import type { Account } from '@starter/core';
import { hasText } from '@starter/core';
import type { Context, MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import type { SessionsRepository } from '#src/data/sessions-repository.ts';
import { HttpStatus } from '#src/http-status.ts';
import { hashToken, SESSION_COOKIE } from './session-tokens.ts';

export interface SessionEnvironment {
  Variables: { user: Account | undefined };
}

const PUBLIC_PATHS = new Set(['/api/session', '/api/registrations', '/api/cron/reminders']);

export const findOwner = (context: Context<SessionEnvironment>) => context.get('user')?.id ?? '';

export function authenticate(sessions: SessionsRepository): MiddlewareHandler<SessionEnvironment> {
  return async (context, next) => {
    const token = getCookie(context, SESSION_COOKIE);
    context.set(
      'user',
      hasText(token) ? await sessions.findActiveUser(hashToken(token)) : undefined,
    );
    await next();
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
