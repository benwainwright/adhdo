import { expect, it } from 'bun:test';
import { GreetingsRepository } from '#src/data/greetings-repository.ts';
import { migratedDatabase } from '#test/support/migrated-database.ts';
import { greetings } from '#src/schema.ts';

it('reads the selected greeting and inherits the table revision', async () => {
  const database = await migratedDatabase();
  try {
    const repository = new GreetingsRepository(database);
    expect(await repository.getRevision()).toBe(0);
    await database.insert(greetings).values({ id: 2, message: 'Other' });
    expect(await repository.getRevision()).toBe(2);
    expect(await repository.findGreeting()).toEqual({ message: 'Hello from PostgreSQL' });
    await database.delete(greetings);
    expect(await repository.getRevision()).toBe(3);
    expect(await repository.findGreeting()).toBeUndefined();
  } finally {
    await database.$client.close();
  }
});
