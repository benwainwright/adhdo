import { eq } from 'drizzle-orm';
import { settings } from '#src/schema.ts';
import { Repository, type Database } from './repository.ts';

export class SettingsRepository extends Repository<typeof settings> {
  public constructor(database: Database) {
    super(database, settings);
  }

  public async findSettings() {
    const [row] = await this.database
      .select({ heading: this.table.heading })
      .from(this.table)
      .where(eq(this.table.id, 1));
    return row;
  }
}
