import { CheckInsRepository } from './check-ins-repository.ts';
import { CompletionsRepository } from './completions-repository.ts';
import { EngagementRepository } from './engagement-repository.ts';
import { InboxRepository } from './inbox-repository.ts';
import { PlansRepository } from './plans-repository.ts';
import { ProjectsRepository } from './projects-repository.ts';
import type { Database } from './repository.ts';
import { ResponsibilitiesRepository } from './responsibilities-repository.ts';
import { SessionsRepository } from './sessions-repository.ts';
import { SettingsRepository } from './settings-repository.ts';
import { TasksRepository } from './tasks-repository.ts';
import { UsersRepository } from './users-repository.ts';
import { createWithData } from './with-data.ts';

export const createWithAppData = (database: Database) =>
  createWithData({
    settings: new SettingsRepository(database),
    users: new UsersRepository(database),
    sessions: new SessionsRepository(database),
    inbox: new InboxRepository(database),
    tasks: new TasksRepository(database),
    projects: new ProjectsRepository(database),
    responsibilities: new ResponsibilitiesRepository(database),
    completions: new CompletionsRepository(database),
    checkIns: new CheckInsRepository(database),
    plans: new PlansRepository(database),
    engagement: new EngagementRepository(database),
  });

export type WithAppData = ReturnType<typeof createWithAppData>;
