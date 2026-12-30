import { sql } from 'drizzle-orm';
import { check, index, integer, jsonb, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const greetings = pgTable('greetings', {
  id: integer('id').primaryKey(),
  revision: uuid('revision').defaultRandom().notNull(),
  message: text('message').notNull(),
});

export const dataVersion = pgTable(
  'data_version',
  {
    id: integer('id').primaryKey(),
    version: integer('version').default(0).notNull(),
    revisions: jsonb('revisions').$type<Record<string, number>>().default({}).notNull(),
  },
  (table) => [check('data_version_singleton', sql`${table.id} = 1`)],
);

export const settings = pgTable('settings', {
  id: integer('id').primaryKey(),
  heading: text('heading').notNull(),
});

export const users = pgTable(
  'users',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    email: text('email').notNull().unique(),
    passwordHash: text('password_hash').notNull(),
    role: text('role', { enum: ['member', 'admin'] })
      .default('member')
      .notNull(),
    status: text('status', { enum: ['pending', 'active'] })
      .default('pending')
      .notNull(),
  },
  (table) => [
    check('users_role', sql`${table.role} IN ('member', 'admin')`),
    check('users_status', sql`${table.status} IN ('pending', 'active')`),
  ],
);

export const sessions = pgTable('sessions', {
  tokenHash: text('token_hash').primaryKey(),
  userId: uuid('user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
});

export const inboxItems = pgTable(
  'inbox_items',
  {
    id: uuid('id').primaryKey(),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    text: text('text').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('inbox_items_owner_created').on(table.ownerId, table.createdAt)],
);
