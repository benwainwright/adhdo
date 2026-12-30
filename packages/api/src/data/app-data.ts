import { GreetingsRepository } from './greetings-repository.ts';
import { InboxRepository } from './inbox-repository.ts';
import type { Database } from './repository.ts';
import { SessionsRepository } from './sessions-repository.ts';
import { SettingsRepository } from './settings-repository.ts';
import { TasksRepository } from './tasks-repository.ts';
import { UsersRepository } from './users-repository.ts';
import { createWithData } from './with-data.ts';

export const createWithAppData = (database: Database) =>
  createWithData({
    greetings: new GreetingsRepository(database),
    settings: new SettingsRepository(database),
    users: new UsersRepository(database),
    sessions: new SessionsRepository(database),
    inbox: new InboxRepository(database),
    tasks: new TasksRepository(database),
  });

export type WithAppData = ReturnType<typeof createWithAppData>;
