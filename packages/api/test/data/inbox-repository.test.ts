import { getTableConfig } from 'drizzle-orm/pg-core';
import { expect, it } from 'bun:test';
import { InboxRepository } from '#src/data/inbox-repository.ts';
import { inboxItems, users } from '#src/database/schema.ts';
import { migratedDatabase } from '#test/support/migrated-database.ts';

const OWNER = { id: '3f0e7f3a-6f0b-4c53-9d0b-6d2f6f0a1b2c', email: 'ada@example.com' };

it('removes a person’s items along with the person', async () => {
  const [owner] = getTableConfig(inboxItems).foreignKeys;
  expect(owner?.reference().foreignTable).toBe(users);
  const database = await migratedDatabase();
  try {
    await database.insert(users).values({ ...OWNER, passwordHash: 'hash' });
    const inbox = new InboxRepository(database);
    await inbox.saveItemOnce(OWNER.id, { id: crypto.randomUUID(), text: 'book dentist' });
    expect(await inbox.listItems(OWNER.id)).toHaveLength(1);
    await database.delete(users);
    expect(await inbox.listItems(OWNER.id)).toEqual([]);
  } finally {
    await database.$client.close();
  }
});
