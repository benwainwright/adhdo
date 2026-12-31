import { findProjectStatus, type NewProject, type ProjectChange } from '@starter/core';
import { and, asc, eq, getTableColumns, sql, type SQL } from 'drizzle-orm';
import { projects, tasks } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

const movedAt =
  sql<Date>`greatest(${projects.consideredAt}, max(${tasks.createdAt}), max(${tasks.finishedAt}))`.mapWith(
    projects.consideredAt,
  );

async function listWhere(database: Database, condition: SQL | undefined) {
  const { ownerId: _ownerId, consideredAt: _consideredAt, ...columns } = getTableColumns(projects);
  const rows = await database
    .select({ ...columns, movedAt })
    .from(projects)
    .leftJoin(tasks, eq(tasks.projectId, projects.id))
    .where(condition)
    .groupBy(projects.id)
    .orderBy(asc(projects.createdAt), asc(projects.id));
  return rows.map((row) => ({
    ...row,
    createdAt: row.createdAt.toISOString(),
    movedAt: row.movedAt.toISOString(),
    finishedAt: row.finishedAt?.toISOString() ?? null,
  }));
}

const withOwner = (ownerId: string, id: string) =>
  and(eq(projects.id, id), eq(projects.ownerId, ownerId));

export async function createProjectOnce(
  database: Database,
  values: NewProject & { readonly ownerId: string },
) {
  await database.insert(projects).values(values).onConflictDoNothing();
  const [saved] = await listWhere(database, withOwner(values.ownerId, values.id));
  return saved;
}

export class ProjectsRepository extends Repository<typeof projects> {
  public constructor(database: Database) {
    super(database, projects);
  }

  public async listProjects(ownerId: string) {
    return listWhere(this.database, eq(this.table.ownerId, ownerId));
  }

  public async isAllowed(ownerId: string, projectId: string | null) {
    if (projectId === null) {
      return true;
    }
    const rows = await this.database
      .select({ id: this.table.id })
      .from(this.table)
      .where(withOwner(ownerId, projectId));
    return rows.length > 0;
  }

  public async saveProjectOnce(ownerId: string, details: NewProject) {
    return createProjectOnce(this.database, { ...details, ownerId });
  }

  public async updateDetails(ownerId: string, { id, ...details }: NewProject) {
    const owned = withOwner(ownerId, id);
    await this.database
      .update(this.table)
      .set({ ...details, consideredAt: new Date() })
      .where(owned);
    const [saved] = await listWhere(this.database, owned);
    return saved;
  }

  public async updateStatus(ownerId: string, { id, kind }: ProjectChange & { id: string }) {
    const status = findProjectStatus({ kind });
    const isFinished = status === 'completed' || status === 'archived';
    const owned = withOwner(ownerId, id);
    const now = new Date();
    await this.database
      .update(this.table)
      .set({ status, consideredAt: now, finishedAt: isFinished ? now : null })
      .where(owned);
    const [saved] = await listWhere(this.database, owned);
    return saved;
  }
}
