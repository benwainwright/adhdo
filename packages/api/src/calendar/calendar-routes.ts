import { hasText } from '@starter/core';
import { Hono, type Context } from 'hono';
import { deleteCookie, getCookie, setCookie } from 'hono/cookie';
import { findOwner, type SessionEnvironment } from '#src/accounts/authentication.ts';
import { createToken, hashToken } from '#src/accounts/session-tokens.ts';
import { declareNoEtag } from '#src/app/answer-not-modified.ts';
import type { WithAppData } from '#src/data/app-data.ts';
import { HttpStatus } from '#src/http-status.ts';
import type { CalendarSource } from './calendar-provider.ts';
import { readCalendar } from './read-calendar.ts';
import { makeEncrypted, readEncrypted } from './secret-box.ts';

export interface CalendarOptions {
  readonly secure: boolean;
  readonly source: CalendarSource | undefined;
}

const VERIFIER_COOKIE = 'calendar_verifier';
const VERIFIER_SECONDS = 600;
const VERIFIER_PATH = '/api/calendar';
const SETTINGS = '/settings';
const FAILED = '/settings?calendar=failed';

const deriveState = (verifier: string, ownerId: string) => hashToken(`${verifier}:${ownerId}`);

const findStatusWith = (withData: WithAppData, { source }: CalendarOptions) =>
  withData(
    { readWrite: ['calendars'] },
    async ({ calendars }, context: Context<SessionEnvironment>) => {
      const reader = { ownerId: findOwner(context), now: new Date() };
      return context.json(await readCalendar({ calendars, source }, reader), HttpStatus.Ok);
    },
  );

const openConsentWith =
  ({ source, secure }: CalendarOptions) =>
  (context: Context<SessionEnvironment>) => {
    if (!source) {
      return context.redirect(FAILED, HttpStatus.Found);
    }
    const verifier = createToken();
    setCookie(context, VERIFIER_COOKIE, verifier, {
      secure,
      httpOnly: true,
      sameSite: 'Lax',
      path: VERIFIER_PATH,
      maxAge: VERIFIER_SECONDS,
    });
    const state = deriveState(verifier, findOwner(context));
    const url = source.provider.buildConsentUrl({ state, challenge: hashToken(verifier) });
    return context.redirect(url, HttpStatus.Found);
  };

async function fetchGrantedToken(
  context: Context<SessionEnvironment>,
  { provider }: CalendarSource,
) {
  const verifier = getCookie(context, VERIFIER_COOKIE);
  const { code, state } = context.req.query();
  const isExpected = hasText(verifier) && state === deriveState(verifier, findOwner(context));
  return isExpected && hasText(code) ? provider.fetchToken({ code, verifier }) : undefined;
}

const saveGrantWith = (withData: WithAppData, { source, secure }: CalendarOptions) =>
  withData(
    { write: ['calendars'] },
    async ({ calendars }, context: Context<SessionEnvironment>) => {
      if (context.req.query('error') === 'access_denied') {
        return context.redirect(SETTINGS, HttpStatus.Found);
      }
      const token = source && (await fetchGrantedToken(context, source));
      deleteCookie(context, VERIFIER_COOKIE, { secure, path: VERIFIER_PATH });
      if (!source || !hasText(token)) {
        return context.redirect(FAILED, HttpStatus.Found);
      }
      const box = { secret: source.secret, ownerId: findOwner(context) };
      await calendars.saveCalendar(box.ownerId, makeEncrypted(box, token));
      return context.redirect(SETTINGS, HttpStatus.Found);
    },
  );

const removeCalendarWith = (withData: WithAppData, { source }: CalendarOptions) =>
  withData(
    { write: ['calendars'] },
    async ({ calendars }, context: Context<SessionEnvironment>) => {
      const ownerId = findOwner(context);
      const calendar = await calendars.deleteCalendar(ownerId);
      if (source && calendar) {
        const token = readEncrypted({ secret: source.secret, ownerId }, calendar.encryptedToken);
        await (hasText(token) && source.provider.removeAccess(token));
      }
      return context.json({ ok: true }, HttpStatus.Ok);
    },
  );

export const createCalendarRoutes = (withData: WithAppData, options: CalendarOptions) =>
  new Hono()
    .get('/api/calendar', findStatusWith(withData, options))
    .get('/api/calendar/connect', declareNoEtag, openConsentWith(options))
    .get('/api/calendar/callback', saveGrantWith(withData, options))
    .delete('/api/calendar', removeCalendarWith(withData, options));
