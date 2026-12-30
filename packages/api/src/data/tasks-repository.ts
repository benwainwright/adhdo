import type { NewTask, TaskChange, TaskDetails, TaskSteps } from '@starter/core';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { taskEvents, tasks } from '#src/schema.ts';
import { Repository, type Database } from './repository.ts';

type Row = typeof tasks.$inferSelect;

const MOST_FINISHED = 100;

const toTask = ({ ownerId: _ownerId, ...row }: Row) => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
  consideredAt: row.consideredAt.toISOString(),
  finishedAt: row.finishedAt?.toISOString() ?? null,
});

function describeChange(change: TaskChange) {
  switch (change.kind) {
    case 'complete': {
      return { status: 'completed', deferredUntil: null } as const;
    }
    case 'archive': {
      return { status: 'archived', deferredUntil: null } as const;
    }
    case 'wait': {
      return { status: 'waiting', deferredUntil: null } as const;
    }
    case 'reopen': {
      return { status: 'available', deferredUntil: null } as const;
    }
    case 'defer': {
      return { status: 'available', deferredUntil: change.until } as const;
    }
  }
}

const isFinished = (status: Row['status']) => status === 'completed' || status === 'archived';

export interface OwnedTask extends NewTask {
  readonly ownerId: string;
  readonly originalText?: string;
}

export async function createTaskOnce(database: Database, values: OwnedTask) {
  await database.insert(tasks).values(values).onConflictDoNothing();
  const [row] = await database
    .select()
    .from(tasks)
    .where(and(eq(tasks.id, values.id), eq(tasks.ownerId, values.ownerId)));
  return row && toTask(row);
}

export class TasksRepository extends Repository<typeof tasks> {
  public constructor(database: Database) {
    super(database, tasks);
  }

  public async listOpen(ownerId: string) {
    const rows = await this.database
      .select()
      .from(this.table)
      .where(
        and(eq(this.table.ownerId, ownerId), inArray(this.table.status, ['available', 'waiting'])),
      )
      .orderBy(asc(this.table.createdAt), asc(this.table.id));
    return rows.map((row) => toTask(row));
  }

  public async listFinished(ownerId: string) {
    const rows = await this.database
      .select()
      .from(this.table)
      .where(
        and(eq(this.table.ownerId, ownerId), inArray(this.table.status, ['completed', 'archived'])),
      )
      .orderBy(desc(this.table.finishedAt), desc(this.table.id))
      .limit(MOST_FINISHED);
    return rows.map((row) => toTask(row));
  }

  public async saveTaskOnce(ownerId: string, details: NewTask) {
    return createTaskOnce(this.database, { ...details, ownerId });
  }

  public async saveStepsOnce(ownerId: string, { id, steps }: TaskSteps & { id: string }) {
    const owned = and(eq(this.table.id, id), eq(this.table.ownerId, ownerId));
    const start = Date.now();
    return this.database.transaction(async (transaction) => {
      const [parent] = await transaction
        .update(this.table)
        .set({ consideredAt: new Date(start) })
        .where(owned)
        .returning();
      if (!parent) {
        return;
      }
      const { projectId, importance } = parent;
      const shared = { ownerId, projectId, importance, parentId: id, notes: '' };
      const rows = steps.map((step, index) => ({
        ...step,
        ...shared,
        effort: 'unknown' as const,
        createdAt: new Date(start + index),
      }));
      await transaction.insert(this.table).values(rows).onConflictDoNothing();
      return toTask(parent);
    });
  }

  public async updateDetails(ownerId: string, { id, ...details }: TaskDetails & { id: string }) {
    const [row] = await this.database
      .update(this.table)
      .set({ ...details, consideredAt: new Date() })
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)))
      .returning();
    return row && toTask(row);
  }

  public async updateStatus(ownerId: string, { id, change }: { id: string; change: TaskChange }) {
    const next = describeChange(change);
    const owned = and(eq(this.table.id, id), eq(this.table.ownerId, ownerId));
    return this.database.transaction(async (transaction) => {
      const [current] = await transaction.select().from(this.table).where(owned).for('update');
      if (!current) {
        return;
      }
      if (current.status === next.status && current.deferredUntil === next.deferredUntil) {
        return toTask(current);
      }
      const now = new Date();
      const changes = {
        ...next,
        consideredAt: now,
        finishedAt: isFinished(next.status) ? now : null,
      };
      await transaction.update(this.table).set(changes).where(owned);
      await transaction.insert(taskEvents).values({
        taskId: id,
        ownerId,
        kind: change.kind,
        deferredUntil: next.deferredUntil,
      });
      return toTask({ ...current, ...changes });
    });
  }
}
