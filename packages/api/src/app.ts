import { settings as settingsSchema } from '@starter/core';
import { Hono } from 'hono';
import { createAccountRoutes } from './accounts/account-routes.ts';
import {
  authenticate,
  findOwner,
  requireAdmin,
  requireUserOutsidePublicPaths,
  type SessionEnvironment,
} from './accounts/authentication.ts';
import { createSessionRoutes } from './accounts/session-routes.ts';
import { requireEtag } from './app/answer-not-modified.ts';
import { createCheckInRoutes } from './check-ins/check-in-routes.ts';
import { createWithAppData, type WithAppData } from './data/app-data.ts';
import { EngagementRepository } from './data/engagement-repository.ts';
import type { Database } from './data/repository.ts';
import { SessionsRepository } from './data/sessions-repository.ts';
import { createEngagementRoutes, rememberActivity } from './engagement/engagement-routes.ts';
import { HttpStatus } from './http-status.ts';
import { createInboxRoutes } from './inbox/inbox-routes.ts';
import { createPlanRoutes } from './plans/plan-routes.ts';
import { createProjectRoutes } from './projects/project-routes.ts';
import { createResponsibilityRoutes } from './responsibilities/responsibility-routes.ts';
import { createTaskRoutes } from './tasks/task-routes.ts';

const createSettingsRoutes = (withData: WithAppData) =>
  new Hono().get(
    '/api/settings',
    withData({ read: ['settings'] }, async ({ settings }, context) => {
      const row = await settings.findSettings();
      return row
        ? context.json(settingsSchema.parse(row), HttpStatus.Ok)
        : context.json({ error: 'Missing settings' }, HttpStatus.Unavailable);
    }),
  );

export function createApp(database: Database, { secure = true }: { secure?: boolean } = {}) {
  const withData = createWithAppData(database);
  return new Hono<SessionEnvironment>()
    .use(authenticate(new SessionsRepository(database)))
    .use(requireUserOutsidePublicPaths)
    .use('/api/accounts/*', requireAdmin)
    .use(rememberActivity(new EngagementRepository(database)))
    .use(requireEtag(process.env['VERCEL_DEPLOYMENT_ID'], findOwner))
    .route('/', createSettingsRoutes(withData))
    .route('/', createSessionRoutes(withData, { secure }))
    .route('/', createAccountRoutes(withData))
    .route('/', createInboxRoutes(withData))
    .route('/', createTaskRoutes(withData))
    .route('/', createProjectRoutes(withData))
    .route('/', createResponsibilityRoutes(withData))
    .route('/', createCheckInRoutes(withData))
    .route('/', createPlanRoutes(withData))
    .route('/', createEngagementRoutes(withData));
}
