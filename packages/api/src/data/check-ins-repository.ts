import type { NewCheckIn } from '@starter/core';
import { and, desc, eq } from 'drizzle-orm';
import { checkIns } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

const RECENT_ANSWERS = 60;

export class CheckInsRepository extends Repository<typeof checkIns> {
  public constructor(database: Database) {
    super(database, checkIns);
  }

  public async findLatest(ownerId: string) {
    const [row] = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId))
      .orderBy(desc(this.table.at))
      .limit(1);
    return row ?? null;
  }

  public async listRecent(ownerId: string) {
    return this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId))
      .orderBy(desc(this.table.at))
      .limit(RECENT_ANSWERS);
  }

  public async saveCheckInOnce(ownerId: string, details: NewCheckIn) {
    await this.database
      .insert(this.table)
      .values({ ...details, ownerId })
      .onConflictDoNothing();
    const [row] = await this.database
      .select()
      .from(this.table)
      .where(and(eq(this.table.id, details.id), eq(this.table.ownerId, ownerId)));
    return row;
  }
}
