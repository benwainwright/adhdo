import type { WeeklyPlan } from '@starter/core';
import { desc, eq, sql } from 'drizzle-orm';
import { weeklyPlans } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

export class PlansRepository extends Repository<typeof weeklyPlans> {
  public constructor(database: Database) {
    super(database, weeklyPlans);
  }

  public async findLatest(ownerId: string) {
    const [row] = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId))
      .orderBy(desc(this.table.week))
      .limit(1);
    return row ?? null;
  }

  public async savePlan(ownerId: string, plan: WeeklyPlan) {
    const [row] = await this.database
      .insert(this.table)
      .values({ ...plan, ownerId })
      .onConflictDoUpdate({
        target: [this.table.ownerId, this.table.week],
        set: { ...plan, version: sql`${this.table.version} + 1`, approvedAt: new Date() },
      })
      .returning();
    return row;
  }
}
