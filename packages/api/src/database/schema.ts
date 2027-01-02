import {
  CHECK_IN_KINDS,
  EFFORTS,
  ENERGIES,
  IMPORTANCES,
  MODES,
  OBSTACLES,
  PROJECT_STATUSES,
  RESPONSIBILITY_STATUSES,
  TASK_STATUSES,
  type Objective,
  type Weekday,
} from '@starter/core';
import { sql } from 'drizzle-orm';
import {
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from 'drizzle-orm/pg-core';

export const dataVersion = pgTable(
  'data_version',
  {
    id: integer('id').primaryKey(),
    version: integer('version').default(0).notNull(),
    revisions: jsonb('revisions').$type<Record<string, number>>().default({}).notNull(),
  },
  (table) => [check('data_version_singleton', sql`${table.id} = 1`)],
);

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
    state: text('state', {
      enum: ['unprocessed', 'note', 'discarded', 'task', 'project', 'responsibility'],
    })
      .default('unprocessed')
      .notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    resultId: uuid('result_id'),
    processedAt: timestamp('processed_at', { withTimezone: true }),
  },
  (table) => [index('inbox_items_owner_created').on(table.ownerId, table.createdAt)],
);

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').primaryKey(),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    outcome: text('outcome').notNull(),
    importance: text('importance', { enum: IMPORTANCES }).notNull(),
    status: text('status', { enum: PROJECT_STATUSES }).default('active').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    consideredAt: timestamp('considered_at', { withTimezone: true }).defaultNow().notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
  },
  (table) => [index('projects_owner').on(table.ownerId)],
);

export const responsibilities = pgTable(
  'responsibilities',
  {
    id: uuid('id').primaryKey(),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    intervalDays: integer('interval_days').notNull(),
    estimateMinutes: integer('estimate_minutes'),
    effort: text('effort', { enum: EFFORTS }).notNull(),
    status: text('status', { enum: RESPONSIBILITY_STATUSES }).default('active').notNull(),
    startedFrom: date('started_from'),
    deferredUntil: date('deferred_until'),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('responsibilities_owner').on(table.ownerId),
    check('responsibilities_interval', sql`${table.intervalDays} > 0`),
  ],
);

export const completions = pgTable(
  'responsibility_completions',
  {
    id: uuid('id').primaryKey(),
    responsibilityId: uuid('responsibility_id')
      .notNull()
      .references(() => responsibilities.id, { onDelete: 'cascade' }),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    doneOn: date('done_on').notNull(),
    at: timestamp('at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index('responsibility_completions_done').on(table.responsibilityId, table.doneOn),
    index('responsibility_completions_owner_done').on(table.ownerId, table.doneOn),
  ],
);

export const tasks = pgTable(
  'tasks',
  {
    id: uuid('id').primaryKey(),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    projectId: uuid('project_id').references(() => projects.id, { onDelete: 'set null' }),
    parentId: uuid('parent_id').references((): AnyPgColumn => tasks.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    notes: text('notes').notNull(),
    originalText: text('original_text'),
    dueDate: date('due_date'),
    dueTime: text('due_time'),
    hopedFrom: date('hoped_from'),
    hopedUntil: date('hoped_until'),
    allowedDays: jsonb('allowed_days').$type<Weekday[]>().default([]).notNull(),
    dependsOn: jsonb('depends_on').$type<string[]>().default([]).notNull(),
    estimateMinutes: integer('estimate_minutes'),
    effort: text('effort', { enum: EFFORTS }).notNull(),
    importance: text('importance', { enum: IMPORTANCES }).notNull(),
    status: text('status', { enum: TASK_STATUSES }).default('available').notNull(),
    deferredUntil: date('deferred_until'),
    timesDeferred: integer('times_deferred').default(0).notNull(),
    obstacle: text('obstacle', { enum: OBSTACLES }),
    createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
    consideredAt: timestamp('considered_at', { withTimezone: true }).defaultNow().notNull(),
    finishedAt: timestamp('finished_at', { withTimezone: true }),
  },
  (table) => [
    index('tasks_owner_status').on(table.ownerId, table.status),
    check('tasks_due_time', sql`${table.dueTime} IS NULL OR ${table.dueDate} IS NOT NULL`),
  ],
);

export const taskEvents = pgTable(
  'task_events',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    taskId: uuid('task_id')
      .notNull()
      .references(() => tasks.id, { onDelete: 'cascade' }),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    kind: text('kind', {
      enum: ['complete', 'archive', 'wait', 'reopen', 'keep', 'defer'],
    }).notNull(),
    deferredUntil: date('deferred_until'),
    obstacle: text('obstacle', { enum: OBSTACLES }),
    at: timestamp('at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('task_events_owner_at').on(table.ownerId, table.at)],
);

export const weeklyPlans = pgTable(
  'weekly_plans',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    week: date('week').notNull(),
    mode: text('mode', { enum: MODES }).notNull(),
    objectives: jsonb('objectives').$type<Objective[]>().notNull(),
    reflection: text('reflection').notNull(),
    checkedOn: date('checked_on'),
    carried: jsonb('carried').$type<string[]>().default([]).notNull(),
    version: integer('version').default(1).notNull(),
    approvedAt: timestamp('approved_at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [uniqueIndex('weekly_plans_owner_week').on(table.ownerId, table.week)],
);

export const engagement = pgTable('engagement', {
  ownerId: uuid('owner_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  lastActiveAt: timestamp('last_active_at', { withTimezone: true }).notNull(),
});

export const checkIns = pgTable(
  'check_ins',
  {
    id: uuid('id').primaryKey(),
    ownerId: uuid('owner_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    kind: text('kind', { enum: CHECK_IN_KINDS }).notNull(),
    energy: text('energy', { enum: ENERGIES }).notNull(),
    minutes: integer('minutes'),
    on: date('answered_on').notNull(),
    at: timestamp('at', { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index('check_ins_owner_at').on(table.ownerId, table.at)],
);
