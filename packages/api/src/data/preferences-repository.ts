import { preferences as preferencesSchema, type Preferences } from '@starter/core';
import { eq } from 'drizzle-orm';
import { preferences } from '#src/database/preferences-schema.ts';
import { Repository, type Database } from './repository.ts';

export class PreferencesRepository extends Repository<typeof preferences> {
  public constructor(database: Database) {
    super(database, preferences);
  }

  public async findPreferences(ownerId: string) {
    const [row] = await this.database
      .select()
      .from(this.table)
      .where(eq(this.table.ownerId, ownerId));
    return preferencesSchema.parse(row?.choices ?? {});
  }

  public async savePreferences(ownerId: string, choices: Preferences) {
    await this.database
      .insert(this.table)
      .values({ ownerId, choices })
      .onConflictDoUpdate({ target: this.table.ownerId, set: { choices } });
  }
}
