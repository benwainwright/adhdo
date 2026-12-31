import { sql } from 'drizzle-orm';
import { integer, pgSchema, pgTable, type PgTable } from 'drizzle-orm/pg-core';
import { Hono } from 'hono';
import { expect, expectTypeOf, it, vi } from 'bun:test';
import { requireEtag } from '#src/app/answer-not-modified.ts';
import { createWithData } from '#src/data/with-data.ts';
import { Repository } from '#src/data/repository.ts';
import { migratedDatabase } from '#test/support/migrated-database.ts';
import { greetings } from '#src/database/schema.ts';

class TestRepository<Table extends PgTable> extends Repository<Table> {}

it('refuses to give a revision for a table without a revision trigger', async () => {
  const database = await migratedDatabase();
  try {
    await database.execute(sql`CREATE SCHEMA private`);
    await database.execute(sql`CREATE TABLE private.greetings (id integer)`);
    const columns = { id: integer('id') };
    const outside = new TestRepository(database, pgSchema('private').table('greetings', columns));
    await expect(outside.getRevision()).rejects.toThrow('Untracked table private.greetings');
    const unknown = new TestRepository(database, pgTable('unknown', columns));
    await expect(unknown.getRevision()).rejects.toThrow('Untracked table unknown');
  } finally {
    await database.$client.close();
  }
});

it('shares a single revision query per request and ignores other tables', async () => {
  const database = await migratedDatabase();
  try {
    await database.execute(sql`CREATE TABLE posts (id integer)`);
    await database.execute(sql`CREATE TABLE unrelated (id integer)`);
    const messages = new TestRepository(database, greetings);
    expectTypeOf(messages).toEqualTypeOf<TestRepository<typeof greetings>>();
    const posts = new TestRepository(database, pgTable('posts', { id: integer('id') }));
    expect(await messages.getRevision()).toBe(0);
    const withData = createWithData({ messages, posts });
    const app = new Hono().use(requireEtag()).get(
      '/',
      withData({ read: ['messages', 'posts'] }, (_data, context) => context.text('ok')),
    );
    const select = vi.spyOn(database, 'select');
    const response = await app.request('/');
    expect(select).toHaveBeenCalledOnce();
    const headers = { 'if-none-match': String(response.headers.get('etag')) };
    await database.execute(sql`INSERT INTO unrelated VALUES (1)`);
    expect(await app.request('/', { headers })).toHaveProperty('status', 304);
    await database.execute(sql`INSERT INTO posts VALUES (1)`);
    const changed = await app.request('/', { headers });
    expect(changed.status).toBe(200);
    await database.delete(greetings);
    expect(await messages.getRevision()).toBe(4);
    headers['if-none-match'] = String(changed.headers.get('etag'));
    expect(await app.request('/', { headers })).toHaveProperty('status', 200);
    await database.execute(sql`DELETE FROM data_version`);
    await expect(messages.getRevision()).rejects.toThrow('Missing data_version row');
  } finally {
    await database.$client.close();
  }
});
