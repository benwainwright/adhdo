import { sql } from 'drizzle-orm';
import { getTableConfig } from 'drizzle-orm/pg-core';
import { expect, it } from 'bun:test';
import { migratedDatabase } from '#test/support/migrated-database.ts';
import { dataVersion, greetings } from '#src/database/schema.ts';

const UNCHANGED = {
  settings: 1,
  greetings: 0,
  users: 0,
  sessions: 0,
  inbox_items: 0,
  tasks: 0,
  task_events: 0,
  projects: 0,
  responsibilities: 0,
  responsibility_completions: 0,
  check_ins: 0,
  weekly_plans: 0,
  engagement: 0,
  preferences: 0,
  push_devices: 0,
  notifications: 0,
  calendars: 0,
  access_keys: 0,
};

it('keeps the singleton constraint in the schema used for future migrations', () => {
  expect(getTableConfig(dataVersion).checks.map((check) => check.name)).toContain(
    'data_version_singleton',
  );
});

it('records the latest version of each changed table in one row', async () => {
  const database = await migratedDatabase();
  async function check(version: number, changed: Record<string, number>) {
    expect(await database.select().from(dataVersion)).toEqual([
      { id: 1, version, revisions: { ...UNCHANGED, ...changed } },
    ]);
  }
  try {
    await check(1, {});
    await expect(database.insert(dataVersion).values({ id: 2 })).rejects.toThrow();
    await database.update(greetings).set({ message: 'Changed' });
    await check(2, { greetings: 2 });
    await database.execute(sql`CREATE TABLE "New items" (id integer)`);
    await check(2, { greetings: 2, 'New items': 0 });
    await database.execute(sql`INSERT INTO "New items" VALUES (1), (2)`);
    await check(3, { greetings: 2, 'New items': 3 });
    await database.execute(sql`UPDATE "New items" SET id = 3`);
    await check(4, { greetings: 2, 'New items': 4 });
    await database.execute(sql`DELETE FROM "New items" WHERE id = 3`);
    await check(5, { greetings: 2, 'New items': 5 });
    await database.execute(sql`TRUNCATE "New items"`);
    await check(6, { greetings: 2, 'New items': 6 });
    await expect(
      database.transaction(async (transaction) => {
        await transaction.delete(greetings);
        transaction.rollback();
      }),
    ).rejects.toThrow('Rollback');
    await check(6, { greetings: 2, 'New items': 6 });
  } finally {
    await database.$client.close();
  }
});

it('registers new tables after migrations without relying on an event trigger', async () => {
  const database = await migratedDatabase();
  try {
    await database.execute(sql`DROP EVENT TRIGGER track_new_tables`);
    await database.execute(sql`CREATE TABLE orders (id integer)`);
    await database.execute(sql`SELECT public.install_revision_triggers()`);
    await database.execute(sql`INSERT INTO orders VALUES (1)`);
    await database.execute(sql`SELECT public.install_revision_triggers()`);
    await database.execute(sql`UPDATE orders SET id = 2`);
    expect(await database.select().from(dataVersion)).toEqual([
      { id: 1, version: 3, revisions: { ...UNCHANGED, orders: 3 } },
    ]);
  } finally {
    await database.$client.close();
  }
});
