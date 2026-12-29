import { eq } from 'drizzle-orm';
import { greetings } from '#src/schema.ts';
import { Repository, type Database } from './repository.ts';

export class GreetingsRepository extends Repository<typeof greetings> {
  public constructor(database: Database) {
    super(database, greetings);
  }

  public async findGreeting() {
    const [row] = await this.database
      .select({ message: this.table.message })
      .from(this.table)
      .where(eq(this.table.id, 1));
    return row;
  }
}
