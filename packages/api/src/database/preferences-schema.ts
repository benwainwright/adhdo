import type { Preferences } from '@starter/core';
import { jsonb, pgTable, uuid } from 'drizzle-orm/pg-core';
import { users } from './schema.ts';

export const preferences = pgTable('preferences', {
  ownerId: uuid('owner_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  choices: jsonb('choices').$type<Preferences>().notNull(),
});
