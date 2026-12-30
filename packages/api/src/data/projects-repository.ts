import { findProjectStatus, type NewProject, type ProjectChange } from '@starter/core';
import { and, asc, eq } from 'drizzle-orm';
import { projects } from '#src/schema.ts';
import { Repository, type Database } from './repository.ts';

type Row = typeof projects.$inferSelect;

const toProject = ({ ownerId: _ownerId, ...row }: Row) => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
  finishedAt: row.finishedAt?.toISOString() ?? null,
});

export async function createProjectOnce(
  database: Database,
  values: NewProject & { readonly ownerId: string },
) {
  await database.insert(projects).values(values).onConflictDoNothing();
  const [row] = await database
    .select()
    .from(projects)
    .where(and(eq(projects.id, values.id), eq(projects.ownerId, values.ownerId)));
  return row && toProject(row);
}

export class ProjectsRepository extends Repository<typeof projects> {
  public constructor(database: Database) {
    super(database, projects);
  }

  public async listProjects(ownerId: string) {
    const rows = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId))
      .orderBy(asc(this.table.createdAt), asc(this.table.id));
    return rows.map((row) => toProject(row));
  }

  public async isAllowed(ownerId: string, projectId: string | null) {
    if (projectId === null) {
      return true;
    }
    const rows = await this.database
      .select({ id: this.table.id })
      .from(this.table)
      .where(and(eq(this.table.id, projectId), eq(this.table.ownerId, ownerId)));
    return rows.length > 0;
  }

  public async saveProjectOnce(ownerId: string, details: NewProject) {
    return createProjectOnce(this.database, { ...details, ownerId });
  }

  public async updateDetails(ownerId: string, { id, ...details }: NewProject) {
    const [row] = await this.database
      .update(this.table)
      .set(details)
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)))
      .returning();
    return row && toProject(row);
  }

  public async updateStatus(ownerId: string, { id, kind }: ProjectChange & { id: string }) {
    const status = findProjectStatus({ kind });
    const isFinished = status === 'completed' || status === 'archived';
    const [row] = await this.database
      .update(this.table)
      .set({ status, finishedAt: isFinished ? new Date() : null })
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)))
      .returning();
    return row && toProject(row);
  }
}
