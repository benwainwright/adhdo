import {
  getTableConfig,
  type PgDatabase,
  type PgQueryResultHKT,
  type PgTable,
} from 'drizzle-orm/pg-core';
import { dataVersion } from '#src/database/schema.ts';

export type Database = Pick<
  PgDatabase<PgQueryResultHKT>,
  'select' | 'insert' | 'update' | 'delete' | 'transaction'
>;
export type RevisionCache = Map<Database, Promise<Record<string, number>>>;

async function loadRevisions(database: Database) {
  const [row] = await database.select({ revisions: dataVersion.revisions }).from(dataVersion);
  if (!row) {
    throw new Error('Missing data_version row');
  }
  return row.revisions;
}

function getRevisionKey(table: PgTable) {
  const { name, schema } = getTableConfig(table);
  return schema === undefined ? name : `${schema}.${name}`;
}

export abstract class Repository<Table extends PgTable> {
  public constructor(
    protected readonly database: Database,
    protected readonly table: Table,
  ) {}

  public async getRevision(cache: RevisionCache = new Map()): Promise<number> {
    const pending = cache.get(this.database) ?? loadRevisions(this.database);
    cache.set(this.database, pending);
    const revisions = new Map(Object.entries(await pending));
    const key = getRevisionKey(this.table);
    const revision = revisions.get(key);
    if (revision === undefined) {
      throw new Error(`Untracked table ${key}: run the database migrations`);
    }
    return revision;
  }
}

type ReadVerb = 'get' | 'find' | 'list' | 'count' | 'has' | 'is' | 'exists' | 'search' | 'read';
type WriteVerb =
  | 'set'
  | 'create'
  | 'update'
  | 'delete'
  | 'save'
  | 'insert'
  | 'remove'
  | 'upsert'
  | 'write';

type Methods<Source, Verb extends string> = {
  [
    Key in keyof Source as Key extends `${Verb}${string}`
      ? Source[Key] extends (...parameters: never[]) => unknown
        ? Key
        : never
      : never
  ]: Source[Key];
};

export type Access<Registry, Read, Write, Both> = {
  [Name in keyof Registry & (Read | Write | Both)]: Name extends Both
    ? Registry[Name]
    : Methods<
        Registry[Name],
        (Name extends Read ? ReadVerb : never) | (Name extends Write ? WriteVerb : never)
      >;
};
