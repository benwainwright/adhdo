import { hasText, type Account, type KeyAccess } from '@starter/core';
import type { Context, MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { isKeyAllowed } from '#src/access-keys/is-key-allowed.ts';
import type { AppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';
import { hashToken, SESSION_COOKIE } from './session-tokens.ts';

export interface SessionEnvironment {
  Variables: { user: Account | undefined; keyAccess?: KeyAccess };
}

const PUBLIC_PATHS = new Set(['/api/session', '/api/registrations', '/api/cron/reminders']);

const BEARER = 'Bearer ';

export function readBearer({ req }: Pick<Context, 'req'>) {
  const sent = req.header('authorization');
  return sent?.startsWith(BEARER) === true ? sent.slice(BEARER.length) : undefined;
}

export const findOwner = (context: Context<SessionEnvironment>) => context.get('user')?.id ?? '';

type Credentials = Pick<AppData, 'sessions' | 'accessKeys'>;

async function findSessionUser({ sessions }: Credentials, context: Context<SessionEnvironment>) {
  const token = getCookie(context, SESSION_COOKIE);
  return hasText(token) ? sessions.findActiveUser(hashToken(token)) : undefined;
}

export function authenticate(data: Credentials): MiddlewareHandler<SessionEnvironment> {
  return async (context, next) => {
    const sent = readBearer(context);
    if (sent === undefined) {
      context.set('user', await findSessionUser(data, context));
      return next();
    }
    const key = await data.accessKeys.findActiveKey(hashToken(sent));
    if (key && !isKeyAllowed(key.access, context.req)) {
      return context.json({ error: 'This key can’t do that' }, HttpStatus.Forbidden);
    }
    if (key) {
      context.set('user', key.user);
      context.set('keyAccess', key.access);
      await data.accessKeys.updateLastUsed(key.id, new Date());
    }
    return next();
  };
}

export const requireUserOutsidePublicPaths: MiddlewareHandler<SessionEnvironment> = async (
  context,
  next,
) => {
  if (!PUBLIC_PATHS.has(context.req.path) && !context.get('user')) {
    return context.json({ error: 'Sign in first' }, HttpStatus.Unauthorised);
  }
  return next();
};

export const requireAdmin: MiddlewareHandler<SessionEnvironment> = async (context, next) => {
  if (context.get('user')?.role !== 'admin') {
    return context.json({ error: 'Only an administrator can do this' }, HttpStatus.Forbidden);
  }
  return next();
};
