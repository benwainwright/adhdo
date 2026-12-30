import { settings as settingsSchema } from '@starter/core';
import { Hono } from 'hono';
import { createAccessKeyRoutes } from './access-keys/access-key-routes.ts';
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
import { createCalendarRoutes } from './calendar/calendar-routes.ts';
import { createCheckInRoutes } from './check-ins/check-in-routes.ts';
import { createAppData, createWithAppData, type WithAppData } from './data/app-data.ts';
import type { Database } from './data/repository.ts';
import { createEngagementRoutes, rememberActivity } from './engagement/engagement-routes.ts';
import { HttpStatus } from './http-status.ts';
import { createInboxRoutes } from './inbox/inbox-routes.ts';
import { createMcpRoutes } from './mcp/mcp-routes.ts';
import { createPlanRoutes } from './plans/plan-routes.ts';
import { createPreferenceRoutes } from './preferences/preference-routes.ts';
import { createProjectRoutes } from './projects/project-routes.ts';
import { createReminderRoutes, type ReminderOptions } from './reminders/reminder-routes.ts';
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

export interface AppOptions extends ReminderOptions {
  readonly secure?: boolean;
}

export function createApp(database: Database, { secure = true, ...reminders }: AppOptions = {}) {
  const data = createAppData(database);
  const withData = createWithAppData(data);
  const app = new Hono<SessionEnvironment>()
    .use(authenticate(data))
    .use(requireUserOutsidePublicPaths)
    .use('/api/accounts/*', requireAdmin)
    .use(rememberActivity(data.engagement))
    .use(requireEtag(process.env['VERCEL_DEPLOYMENT_ID'], findOwner))
    .route('/', createSettingsRoutes(withData))
    .route('/', createSessionRoutes(withData, { secure }))
    .route('/', createAccountRoutes(withData))
    .route('/', createAccessKeyRoutes(withData))
    .route('/', createInboxRoutes(withData))
    .route('/', createTaskRoutes(withData))
    .route('/', createProjectRoutes(withData))
    .route('/', createResponsibilityRoutes(withData))
    .route('/', createCheckInRoutes(withData))
    .route('/', createPlanRoutes(withData))
    .route('/', createEngagementRoutes(withData))
    .route('/', createPreferenceRoutes(withData))
    .route('/', createCalendarRoutes(withData, { secure, source: reminders.calendar }))
    .route('/', createReminderRoutes({ data, withData }, reminders));
  app.route(
    '/',
    createMcpRoutes((request) => app.fetch(request)),
  );
  return app;
}
