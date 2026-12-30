import type { Capture, InboxOutcome } from '@starter/core';
import { and, desc, eq } from 'drizzle-orm';
import { inboxItems } from '#src/schema.ts';
import { Repository, type Database } from './repository.ts';
import { createTaskOnce } from './tasks-repository.ts';

type Item = typeof inboxItems.$inferSelect;

const toInboxItem = ({ id, text, createdAt }: Item) => ({
  id,
  text,
  createdAt: createdAt.toISOString(),
});

const findResultId = (outcome: InboxOutcome) => (outcome.kind === 'task' ? outcome.task.id : null);

async function createResult(
  database: Database,
  { item, outcome }: { item: Item; outcome: InboxOutcome },
) {
  if (outcome.kind !== 'task') {
    return 'created';
  }
  const { ownerId, text: originalText } = item;
  const created = await createTaskOnce(database, { ...outcome.task, ownerId, originalText });
  return created ? 'created' : 'taken';
}

export class InboxRepository extends Repository<typeof inboxItems> {
  public constructor(database: Database) {
    super(database, inboxItems);
  }

  public async listItems(ownerId: string, state: 'unprocessed' | 'note' = 'unprocessed') {
    const rows = await this.database
      .select()
      .from(this.table)
      .where(and(eq(this.table.ownerId, ownerId), eq(this.table.state, state)))
      .orderBy(desc(this.table.createdAt), desc(this.table.id));
    return rows.map((row) => toInboxItem(row));
  }

  public async saveItemOnce(ownerId: string, { id, text }: Capture) {
    await this.database.insert(this.table).values({ id, ownerId, text }).onConflictDoNothing();
    const [row] = await this.database
      .select()
      .from(this.table)
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)));
    return row && toInboxItem(row);
  }

  public async updateOutcome(
    ownerId: string,
    { id, outcome }: { id: string; outcome: InboxOutcome },
  ) {
    const owned = and(eq(this.table.id, id), eq(this.table.ownerId, ownerId));
    const resultId = findResultId(outcome);
    return this.database.transaction(async (transaction) => {
      const [item] = await transaction.select().from(this.table).where(owned).for('update');
      if (!item) {
        return 'missing';
      }
      if (item.resultId !== null) {
        return item.resultId === resultId ? 'saved' : 'converted';
      }
      if ((await createResult(transaction, { item, outcome })) === 'taken') {
        return 'converted';
      }
      const processedAt = outcome.kind === 'unprocessed' ? null : new Date();
      await transaction
        .update(this.table)
        .set({ state: outcome.kind, resultId, processedAt })
        .where(owned);
      return 'saved';
    });
  }
}
