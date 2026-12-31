import { asc, eq } from 'drizzle-orm';
import { sessions, users } from '#src/database/schema.ts';
import { Repository, type Database } from './repository.ts';

interface NewUser {
  email: string;
  passwordHash: string;
}

export const accountColumns = {
  id: users.id,
  email: users.email,
  role: users.role,
  status: users.status,
};

export class UsersRepository extends Repository<typeof users> {
  public constructor(database: Database) {
    super(database, users);
  }

  public async findByEmail(email: string) {
    const [row] = await this.database
      .select({ ...accountColumns, passwordHash: this.table.passwordHash })
      .from(this.table)
      .where(eq(this.table.email, email));
    return row;
  }

  public async listAccounts() {
    return this.database.select(accountColumns).from(this.table).orderBy(asc(this.table.email));
  }

  public async createPending(user: NewUser) {
    const created = await this.database
      .insert(this.table)
      .values({ ...user, role: 'member', status: 'pending' })
      .onConflictDoNothing()
      .returning({ id: this.table.id });
    return created.length > 0;
  }

  public async updateToActive(id: string) {
    const [row] = await this.database
      .update(this.table)
      .set({ status: 'active' })
      .where(eq(this.table.id, id))
      .returning(accountColumns);
    return row;
  }

  public async saveAdmin({ email, passwordHash }: NewUser) {
    const access = { passwordHash, role: 'admin', status: 'active' } as const;
    await this.database.transaction(async (transaction) => {
      const saved = await transaction
        .insert(this.table)
        .values({ email, ...access })
        .onConflictDoUpdate({ target: this.table.email, set: access })
        .returning({ id: this.table.id });
      for (const { id } of saved) {
        await transaction.delete(sessions).where(eq(sessions.userId, id));
      }
    });
  }
}
