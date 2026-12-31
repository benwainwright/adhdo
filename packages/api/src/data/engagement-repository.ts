import { eq, lt } from 'drizzle-orm';
import { engagement } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

const HOUR_MS = 3_600_000;

export class EngagementRepository extends Repository<typeof engagement> {
  public constructor(database: Database) {
    super(database, engagement);
  }

  public async findLastActive(ownerId: string) {
    const [row] = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId));
    return row?.lastActiveAt.toISOString() ?? null;
  }

  public async saveActivity(ownerId: string, now: Date) {
    const hourAgo = new Date(now.getTime() - HOUR_MS);
    const beforeThen = lt(this.table.lastActiveAt, hourAgo);
    await this.database
      .insert(this.table)
      .values({ ownerId, lastActiveAt: now })
      .onConflictDoUpdate({
        target: this.table.ownerId,
        set: { lastActiveAt: now },
        setWhere: beforeThen,
      });
  }
}
