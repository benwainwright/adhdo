import type { Capture } from '@starter/core';
import { and, desc, eq } from 'drizzle-orm';
import { inboxItems } from '#src/schema.ts';
import { Repository, type Database } from './repository.ts';

const toInboxItem = ({ id, text, createdAt }: typeof inboxItems.$inferSelect) => ({
  id,
  text,
  createdAt: createdAt.toISOString(),
});

export class InboxRepository extends Repository<typeof inboxItems> {
  public constructor(database: Database) {
    super(database, inboxItems);
  }

  public async listItems(ownerId: string) {
    const rows = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId))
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
}
