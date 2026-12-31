import type { Reminder } from '@starter/core';
import { and, asc, eq, inArray, lt, lte, or, sql } from 'drizzle-orm';
import { notifications } from '#src/database/reminders-schema.ts';
import { Repository, type Database } from './repository.ts';

export type StoredNotification = typeof notifications.$inferSelect;
export type NotificationUpdate = Partial<
  Pick<StoredNotification, 'state' | 'dueAt' | 'attempts' | 'lastError' | 'sentAt'>
>;

export const MOST_ATTEMPTS = 4;
const LARGEST_BATCH = 20;
const LEASE_MS = 300_000;
const SNOOZE_MS = 3_600_000;
const SNOOZED_LIFE_MS = 14_400_000;

const addTime = (now: Date, milliseconds: number) => new Date(now.getTime() + milliseconds);

const canStillSend = ({ expiresAt, attempts }: StoredNotification, now: Date) =>
  expiresAt > now && attempts < MOST_ATTEMPTS;

const listIds = (rows: readonly StoredNotification[]) => rows.map(({ id }) => id);

export class NotificationsRepository extends Repository<typeof notifications> {
  public constructor(database: Database) {
    super(database, notifications);
  }

  public async saveRemindersOnce(
    ownerId: string,
    { reminders, now }: { reminders: readonly Reminder[]; now: Date },
  ) {
    const rows = reminders.map((reminder) => ({ ...reminder, ownerId, dueAt: now }));
    if (rows.length > 0) {
      await this.database.insert(this.table).values(rows).onConflictDoNothing();
    }
  }

  public async updateToClaimed(now: Date) {
    const due = and(eq(this.table.state, 'pending'), lte(this.table.dueAt, now));
    const abandoned = and(eq(this.table.state, 'sending'), lt(this.table.leaseUntil, now));
    return this.database.transaction(async (transaction) => {
      const waiting = await transaction
        .select()
        .from(this.table)
        .where(or(due, abandoned))
        .orderBy(asc(this.table.dueAt))
        .limit(LARGEST_BATCH)
        .for('update', { skipLocked: true });
      const claimed = waiting.filter((row) => canStillSend(row, now));
      const late = waiting.filter((row) => !canStillSend(row, now));
      if (late.length > 0) {
        const amongLate = inArray(this.table.id, listIds(late));
        await transaction.update(this.table).set({ state: 'expired' }).where(amongLate);
      }
      if (claimed.length === 0) {
        return [];
      }
      const attempts = sql`${this.table.attempts} + 1`;
      return transaction
        .update(this.table)
        .set({ state: 'sending', leaseUntil: addTime(now, LEASE_MS), attempts })
        .where(inArray(this.table.id, listIds(claimed)))
        .returning();
    });
  }

  public async updateOutcome(id: string, update: NotificationUpdate) {
    await this.database
      .update(this.table)
      .set({ ...update, leaseUntil: null })
      .where(eq(this.table.id, id));
  }

  public async updateToSnoozed(ownerId: string, { id, now }: { id: string; now: Date }) {
    const later = {
      state: 'pending',
      dueAt: addTime(now, SNOOZE_MS),
      expiresAt: addTime(now, SNOOZED_LIFE_MS),
      attempts: 0,
    } as const;
    const alreadySent = and(eq(this.table.id, id), eq(this.table.state, 'sent'));
    await this.database
      .update(this.table)
      .set(later)
      .where(and(alreadySent, eq(this.table.ownerId, ownerId)));
  }

  public async updateToOpened(ownerId: string, { id, now }: { id: string; now: Date }) {
    await this.database
      .update(this.table)
      .set({ openedAt: now })
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)));
  }
}
