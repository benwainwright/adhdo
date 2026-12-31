import {
  describeResponsibilityState,
  type NewResponsibility,
  type ResponsibilityChange,
  type ResponsibilityDetails,
} from '@starter/core';
import { and, asc, eq, getTableColumns, sql, type SQL } from 'drizzle-orm';
import { completions, responsibilities } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

const lastDoneOn = sql<
  string | null
>`greatest(max(${completions.doneOn}), ${responsibilities.startedFrom})::text`;

async function listWhere(database: Database, condition: SQL | undefined) {
  const {
    ownerId: _ownerId,
    startedFrom: _startedFrom,
    ...columns
  } = getTableColumns(responsibilities);
  const rows = await database
    .select({ ...columns, lastDoneOn })
    .from(responsibilities)
    .leftJoin(completions, eq(completions.responsibilityId, responsibilities.id))
    .where(condition)
    .groupBy(responsibilities.id)
    .orderBy(asc(responsibilities.createdAt), asc(responsibilities.id));
  return rows.map((row) => ({ ...row, createdAt: row.createdAt.toISOString() }));
}

const withOwner = (ownerId: string, id: string) =>
  and(eq(responsibilities.id, id), eq(responsibilities.ownerId, ownerId));

export async function createResponsibilityOnce(
  database: Database,
  { lastDoneOn: startedFrom, ...values }: NewResponsibility & { readonly ownerId: string },
) {
  await database
    .insert(responsibilities)
    .values({ ...values, startedFrom })
    .onConflictDoNothing();
  const [saved] = await listWhere(database, withOwner(values.ownerId, values.id));
  return saved;
}

export class ResponsibilitiesRepository extends Repository<typeof responsibilities> {
  public constructor(database: Database) {
    super(database, responsibilities);
  }

  public async listResponsibilities(ownerId: string) {
    return listWhere(this.database, eq(this.table.ownerId, ownerId));
  }

  public async saveOnce(ownerId: string, details: NewResponsibility) {
    return createResponsibilityOnce(this.database, { ...details, ownerId });
  }

  public async updateDetails(
    ownerId: string,
    { id, ...details }: ResponsibilityDetails & { id: string },
  ) {
    const owned = withOwner(ownerId, id);
    await this.database.update(this.table).set(details).where(owned);
    const [saved] = await listWhere(this.database, owned);
    return saved;
  }

  public async updateStatus(
    ownerId: string,
    { id, change }: { id: string; change: ResponsibilityChange },
  ) {
    const owned = withOwner(ownerId, id);
    await this.database.update(this.table).set(describeResponsibilityState(change)).where(owned);
    const [saved] = await listWhere(this.database, owned);
    return saved;
  }
}
