import { engagement as engagementSchema } from '@starter/core';
import { Hono, type Context, type MiddlewareHandler } from 'hono';
import { MCP_PATH } from '#src/access-keys/is-key-allowed.ts';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import type { EngagementRepository } from '#src/data/engagement-repository.ts';
import { HttpStatus } from '#src/http-status.ts';

const isAnsweringReminder = (path: string) => path.startsWith('/api/notifications/');

const NOT_WORK = new Set(['/api/session', MCP_PATH]);

const isOwnWork = ({ req, res }: Context<SessionEnvironment>) =>
  req.method !== 'GET' && !NOT_WORK.has(req.path) && !isAnsweringReminder(req.path) && res.ok;

export function rememberActivity(
  engagement: EngagementRepository,
): MiddlewareHandler<SessionEnvironment> {
  return async (context, next) => {
    await next();
    const owner = findOwner(context);
    if (owner !== '' && isOwnWork(context)) {
      await engagement.saveActivity(owner, new Date());
    }
  };
}

const findLastActiveWith = (withData: WithAppData) =>
  withData(
    { read: ['engagement'] },
    async ({ engagement }, context: Context<SessionEnvironment>) => {
      const lastActiveAt = await engagement.findLastActive(findOwner(context));
      return context.json(engagementSchema.parse({ lastActiveAt }), HttpStatus.Ok);
    },
  );

export const createEngagementRoutes = (withData: WithAppData) =>
  new Hono().get('/api/engagement', findLastActiveWith(withData));
