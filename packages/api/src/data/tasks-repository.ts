import {
  countDeferrals,
  findObstacle,
  isCircular,
  type Dependent,
  type NewTask,
  type TaskChange,
  type TaskDetails,
  type TaskSteps,
} from '@starter/core';
import { and, asc, desc, eq, inArray } from 'drizzle-orm';
import { taskEvents, tasks } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

type Row = typeof tasks.$inferSelect;

const MOST_FINISHED = 100;

const toTask = ({ ownerId: _ownerId, ...row }: Row) => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
  consideredAt: row.consideredAt.toISOString(),
  finishedAt: row.finishedAt?.toISOString() ?? null,
});

function describeChange(change: TaskChange, { status, deferredUntil }: Row) {
  switch (change.kind) {
    case 'keep': {
      return { status, deferredUntil };
    }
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

const isSameState = (current: Row, next: Pick<Row, 'status' | 'deferredUntil' | 'obstacle'>) =>
  current.status === next.status &&
  current.deferredUntil === next.deferredUntil &&
  current.obstacle === next.obstacle;

function describeUpdate(current: Row, change: TaskChange) {
  const obstacle = findObstacle(current.obstacle, change);
  const next = { ...describeChange(change, current), obstacle };
  if (isSameState(current, next) && change.kind !== 'keep') {
    return;
  }
  const now = new Date();
  return {
    ...next,
    timesDeferred: countDeferrals(current, change),
    consideredAt: now,
    finishedAt: isFinished(next.status) ? now : null,
  };
}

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

  public async findDependencyProblem(ownerId: string, { id, dependsOn }: Dependent) {
    if (dependsOn.length === 0) {
      return;
    }
    const { table } = this;
    const owned = await this.database
      .select({ id: table.id, parentId: table.parentId, dependsOn: table.dependsOn })
      .from(table)
      .where(eq(table.ownerId, ownerId));
    const known = new Set(owned.map((each) => each.id));
    if (dependsOn.some((each) => !known.has(each))) {
      return 'No such task to wait for';
    }
    return isCircular({ id, dependsOn }, owned)
      ? 'These tasks would wait for each other'
      : undefined;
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
        .set({ consideredAt: new Date(start), timesDeferred: 0, obstacle: null })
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
    const owned = and(eq(this.table.id, id), eq(this.table.ownerId, ownerId));
    return this.database.transaction(async (transaction) => {
      const [current] = await transaction.select().from(this.table).where(owned).for('update');
      const update = current && describeUpdate(current, change);
      if (!update) {
        return current && toTask(current);
      }
      await transaction.update(this.table).set(update).where(owned);
      await transaction.insert(taskEvents).values({
        taskId: id,
        ownerId,
        kind: change.kind,
        deferredUntil: update.deferredUntil,
        obstacle: update.obstacle,
      });
      return toTask({ ...current, ...update });
    });
  }
}
