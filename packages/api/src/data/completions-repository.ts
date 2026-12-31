import { and, eq } from 'drizzle-orm';
import { completions, responsibilities } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

export interface NewCompletion {
  readonly id: string;
  readonly responsibilityId: string;
  readonly doneOn: string;
}

export class CompletionsRepository extends Repository<typeof completions> {
  public constructor(database: Database) {
    super(database, completions);
  }

  public async saveCompletionOnce(ownerId: string, values: NewCompletion) {
    return this.database.transaction(async (transaction) => {
      const owned = await transaction
        .update(responsibilities)
        .set({ deferredUntil: null })
        .where(
          and(
            eq(responsibilities.id, values.responsibilityId),
            eq(responsibilities.ownerId, ownerId),
          ),
        )
        .returning({ id: responsibilities.id });
      if (owned.length === 0) {
        return 'missing';
      }
      await transaction
        .insert(this.table)
        .values({ ...values, ownerId })
        .onConflictDoNothing();
      return 'saved';
    });
  }

  public async deleteCompletion(ownerId: string, id: string) {
    await this.database
      .delete(this.table)
      .where(and(eq(this.table.id, id), eq(this.table.ownerId, ownerId)));
  }
}
