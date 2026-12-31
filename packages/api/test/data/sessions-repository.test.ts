import { getTableConfig } from 'drizzle-orm/pg-core';
import { expect, it } from 'bun:test';
import { sessions, users } from '#src/database/schema.ts';
import { ADMIN, withAccounts } from '#test/support/accounts-app.ts';

it('declares that sessions belong to users for future migrations', () => {
  const [owner] = getTableConfig(sessions).foreignKeys;
  expect(owner?.reference().foreignTable).toBe(users);
  expect(owner?.onDelete).toBe('cascade');
});

it(
  'ends a person’s sessions when their account is deleted',
  withAccounts(async ({ cookieFor, database, send }) => {
    const cookie = await cookieFor(ADMIN);
    await database.delete(users);
    expect(await database.select().from(sessions)).toEqual([]);
    expect(await send('/api/accounts', { cookie })).toHaveProperty('status', 401);
  }),
);
