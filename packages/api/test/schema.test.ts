import { is } from 'drizzle-orm';
import { getTableConfig, PgTable } from 'drizzle-orm/pg-core';
import { expect, it } from 'bun:test';
import * as accessKeysSchema from '#src/access-keys-schema.ts';
import * as calendarSchema from '#src/calendar-schema.ts';
import * as remindersSchema from '#src/reminders-schema.ts';
import * as schema from '#src/schema.ts';

const SHARED = new Set(['greetings', 'data_version', 'settings', 'users']);

const tables = Object.values({
  ...schema,
  ...remindersSchema,
  ...calendarSchema,
  ...accessKeysSchema,
})
  .filter((table) => is(table, PgTable))
  .map((table) => getTableConfig(table));

it.each(tables)('removes $name along with the person it belongs to', ({ name, foreignKeys }) => {
  const parents = foreignKeys.map((key) => key.reference().foreignTable);
  expect(parents.includes(schema.users)).toBe(!SHARED.has(name));
  expect(
    foreignKeys.every(({ onDelete }) => onDelete === 'cascade' || onDelete === 'set null'),
  ).toBe(true);
});
