import { registration } from '@starter/core';
import type { Database } from '#src/data/repository.ts';
import { UsersRepository } from '#src/data/users-repository.ts';
import { hashPassword } from './passwords.ts';

export async function createAdmin(
  database: Database,
  details: { email: string | undefined; password: string | undefined },
) {
  const { email, password } = registration.parse(details);
  const users = new UsersRepository(database);
  await users.saveAdmin({ email, passwordHash: await hashPassword(password) });
}
