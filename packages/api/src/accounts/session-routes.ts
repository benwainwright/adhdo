import { account, credentials, hasText, type Credentials } from '@starter/core';
import { Hono, type Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { validateJsonBody, type JsonContext } from '#src/app/json-body.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';
import type { SessionEnvironment } from './authentication.ts';
import { isPasswordCorrectInConstantTime } from './passwords.ts';
import {
  createToken,
  hashToken,
  SESSION_COOKIE,
  SESSION_SECONDS,
  getSessionExpiry,
} from './session-tokens.ts';

const signInWith = (withData: WithAppData, cookie: { secure: boolean }) =>
  withData(
    { read: ['users'], write: ['sessions'] },
    async ({ users, sessions }, context: JsonContext<Credentials>) => {
      const { email, password } = context.req.valid('json');
      const user = await users.findByEmail(email);
      const isCorrect = await isPasswordCorrectInConstantTime(password, user?.passwordHash);
      if (!user || !isCorrect) {
        return context.json({ error: 'Wrong email or password' }, HttpStatus.Unauthorised);
      }
      if (user.status !== 'active') {
        return context.json({ error: 'Awaiting approval' }, HttpStatus.Forbidden);
      }
      const token = createToken();
      await sessions.createSession({
        tokenHash: hashToken(token),
        userId: user.id,
        expiresAt: getSessionExpiry(),
      });
      setCookie(context, SESSION_COOKIE, token, {
        ...cookie,
        httpOnly: true,
        sameSite: 'Lax',
        path: '/',
        maxAge: SESSION_SECONDS,
      });
      return context.json({ user: account.parse(user) }, HttpStatus.Ok);
    },
  );

const signOutWith = (withData: WithAppData, cookie: { secure: boolean }) =>
  withData({ write: ['sessions'] }, async ({ sessions }, context) => {
    const token = getCookie(context, SESSION_COOKIE);
    if (hasText(token)) {
      await sessions.deleteSession(hashToken(token));
    }
    deleteCookie(context, SESSION_COOKIE, { ...cookie, path: '/' });
    return context.json({ user: null }, HttpStatus.Ok);
  });

export const createSessionRoutes = (withData: WithAppData, cookie: { secure: boolean }) =>
  new Hono()
    .get(
      '/api/session',
      withData({ read: ['users'] }, (_data, context: Context<SessionEnvironment>) =>
        context.json({ user: context.get('user') ?? null }, HttpStatus.Ok),
      ),
    )
    .post('/api/session', validateJsonBody(credentials), signInWith(withData, cookie))
    .delete('/api/session', signOutWith(withData, cookie));
