import { and, eq, gt, lte } from 'drizzle-orm';
import { sessions, users } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';
import { accountColumns } from './users-repository.ts';

export class SessionsRepository extends Repository<typeof sessions> {
  public constructor(database: Database) {
    super(database, sessions);
  }

  public async findActiveUser(tokenHash: string) {
    const unexpired = gt(this.table.expiresAt, new Date());
    const [row] = await this.database
      .select(accountColumns)
      .from(this.table)
      .innerJoin(users, eq(users.id, this.table.userId))
      .where(and(eq(this.table.tokenHash, tokenHash), unexpired, eq(users.status, 'active')));
    return row;
  }

  public async createSession(session: typeof sessions.$inferInsert) {
    const expired = lte(this.table.expiresAt, new Date());
    await this.database.transaction(async (transaction) => {
      await transaction.delete(this.table).where(expired);
      await transaction.insert(this.table).values(session);
    });
  }

  public async deleteSession(tokenHash: string) {
    await this.database.delete(this.table).where(eq(this.table.tokenHash, tokenHash));
  }
}
