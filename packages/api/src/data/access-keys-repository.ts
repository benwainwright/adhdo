import type { NewAccessKey } from '@starter/core';
import { and, asc, eq, isNull, lt, or, sql } from 'drizzle-orm';
import { accessKeys } from '#src/database/access-keys-schema.ts';
import { users } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';
import { accountColumns } from './users-repository.ts';

const HOUR_MS = 3_600_000;

export class AccessKeysRepository extends Repository<typeof accessKeys> {
  public constructor(database: Database) {
    super(database, accessKeys);
  }

  public async listKeys(ownerId: string) {
    const rows = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId))
      .orderBy(asc(this.table.createdAt), asc(this.table.id));
    return rows.map(({ id, name, access, createdAt, lastUsedAt }) => ({
      id,
      name,
      access,
      createdAt: createdAt.toISOString(),
      lastUsedAt: lastUsedAt?.toISOString() ?? null,
    }));
  }

  public async findActiveKey(secretHash: string) {
    const [row] = await this.database
      .select({ id: this.table.id, access: this.table.access, user: accountColumns })
      .from(this.table)
      .innerJoin(users, eq(users.id, this.table.ownerId))
      .where(and(eq(this.table.secretHash, secretHash), eq(users.status, 'active')));
    return row;
  }

  public async saveUnusedKey(ownerId: string, key: NewAccessKey & { readonly secretHash: string }) {
    const { id: _id, ...replacement } = key;
    const saved = await this.database
      .insert(this.table)
      .values({ ...key, ownerId })
      .onConflictDoUpdate({
        target: this.table.id,
        set: replacement,
        setWhere: sql`${this.table.ownerId} = ${ownerId} and ${this.table.lastUsedAt} is null`,
      })
      .returning({ id: this.table.id });
    return saved.length > 0;
  }

  public async updateLastUsed(id: string, now: Date) {
    const anHourAgo = new Date(now.getTime() - HOUR_MS);
    const stale = or(isNull(this.table.lastUsedAt), lt(this.table.lastUsedAt, anHourAgo));
    await this.database
      .update(this.table)
      .set({ lastUsedAt: now })
      .where(and(eq(this.table.id, id), stale));
  }

  public async deleteKey(ownerId: string, id: string) {
    await this.database
      .delete(this.table)
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)));
  }
}
