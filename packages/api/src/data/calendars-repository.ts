import { and, eq } from 'drizzle-orm';
import { calendars } from '#src/database/calendar-schema.ts';
import { Repository, type Database } from './repository.ts';

export type StoredCalendar = typeof calendars.$inferSelect;
export type CalendarReading = Partial<
  Pick<StoredCalendar, 'encryptedEvents' | 'checkedAt' | 'hasLapsed'>
>;

export class CalendarsRepository extends Repository<typeof calendars> {
  public constructor(database: Database) {
    super(database, calendars);
  }

  public async findCalendar(ownerId: string) {
    const [calendar] = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId));
    return calendar;
  }

  public async saveCalendar(ownerId: string, encryptedToken: string) {
    const current = { encryptedToken, encryptedEvents: null, checkedAt: null, hasLapsed: false };
    await this.database
      .insert(this.table)
      .values({ ownerId, ...current })
      .onConflictDoUpdate({ target: this.table.ownerId, set: current });
  }

  public async updateReading(
    { ownerId, encryptedToken }: Pick<StoredCalendar, 'ownerId' | 'encryptedToken'>,
    reading: CalendarReading,
  ) {
    await this.database
      .update(this.table)
      .set(reading)
      .where(and(eq(this.table.ownerId, ownerId), eq(this.table.encryptedToken, encryptedToken)));
  }

  public async deleteCalendar(ownerId: string) {
    const [calendar] = await this.database
      .delete(this.table)
      .where(eq(this.table.ownerId, ownerId))
      .returning();
    return calendar;
  }
}
