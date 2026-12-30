import { calendarStatus } from '@starter/core';
import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts, type accountsApp } from '#test/support/accounts-app.ts';
import { DINNER, fakeCalendar } from '#test/support/fake-calendar.ts';

type Send = Awaited<ReturnType<typeof accountsApp>>['send'];

const FAILED = '/settings?calendar=failed';

const readStatus = async (send: Send, cookie: string) => {
  const response = await send('/api/calendar', { cookie });
  expect(response.headers.get('cache-control')).toContain('no-store');
  return calendarStatus.parse(await response.json());
};

const openConsent = async (send: Send, cookie: string) => {
  const response = await send('/api/calendar/connect', { cookie });
  const verifier = String(response.headers.get('set-cookie')).split(';', 1)[0] ?? '';
  const consent = new URL(String(response.headers.get('location')));
  return { verifier, state: String(consent.searchParams.get('state')) };
};

const returnAs = (send: Send, cookie: string) => async (query: Record<string, string>) => {
  const path = `/api/calendar/callback?${new URLSearchParams(query).toString()}`;
  const response = await send(path, { cookie });
  expect(response.status).toBe(302);
  return response.headers.get('location');
};

const working = fakeCalendar();

it(
  'connects one person’s calendar, and disconnects it',
  withAccounts(
    async ({ approveAda, cookieFor, send }) => {
      await approveAda();
      const cookie = await cookieFor(ADMIN);
      const ada = await cookieFor(ADA);
      expect(await readStatus(send, cookie)).toHaveProperty('kind', 'disconnected');
      const { verifier, state } = await openConsent(send, cookie);
      const returnHere = returnAs(send, `${cookie}; ${verifier}`);
      expect(await returnHere({ code: 'code', state })).toBe('/settings');
      expect(await readStatus(send, cookie)).toMatchObject({ kind: 'connected', busy: [DINNER] });
      expect(await readStatus(send, ada)).toMatchObject({ kind: 'disconnected', busy: [] });
      await send('/api/calendar', { method: 'DELETE', cookie: ada });
      expect(working.provider.removeAccess).not.toHaveBeenCalled();
      await send('/api/calendar', { method: 'DELETE', cookie });
      expect(working.provider.removeAccess).toHaveBeenCalledWith('refresh-token');
      expect(await readStatus(send, cookie)).toHaveProperty('kind', 'disconnected');
      expect(await send('/api/calendar')).toHaveProperty('status', 401);
    },
    { calendar: working.source },
  ),
);

const guarded = fakeCalendar();

it(
  'only accepts an answer to its own question, from the person who asked',
  withAccounts(
    async ({ approveAda, cookieFor, send }) => {
      await approveAda();
      const cookie = await cookieFor(ADMIN);
      const ada = await cookieFor(ADA);
      const { verifier, state } = await openConsent(send, cookie);
      const returnHere = returnAs(send, `${cookie}; ${verifier}`);
      const query = { code: 'code', state };
      expect(await returnAs(send, cookie)(query)).toBe(FAILED);
      expect(await returnAs(send, `${ada}; ${verifier}`)(query)).toBe(FAILED);
      expect(await returnHere({ state })).toBe(FAILED);
      expect(await returnHere({ ...query, state: 'forged' })).toBe(FAILED);
      expect(guarded.provider.fetchToken).not.toHaveBeenCalled();
      guarded.provider.fetchToken.mockResolvedValueOnce(undefined);
      expect(await returnHere(query)).toBe(FAILED);
      expect(await returnHere({ error: 'access_denied', state })).toBe('/settings');
      expect(await readStatus(send, cookie)).toHaveProperty('kind', 'disconnected');
    },
    { calendar: guarded.source },
  ),
);

const rekeyed = fakeCalendar();

it(
  'disconnects a calendar whose secret can no longer be read',
  withAccounts(
    async ({ cookieFor, send }) => {
      const cookie = await cookieFor(ADMIN);
      const { verifier, state } = await openConsent(send, cookie);
      await returnAs(send, `${cookie}; ${verifier}`)({ code: 'code', state });
      rekeyed.source.secret = 'changed';
      expect(await readStatus(send, cookie)).toHaveProperty('kind', 'lapsed');
      await send('/api/calendar', { method: 'DELETE', cookie });
      expect(rekeyed.provider.removeAccess).not.toHaveBeenCalled();
      expect(await readStatus(send, cookie)).toHaveProperty('kind', 'disconnected');
    },
    { calendar: rekeyed.source },
  ),
);

it(
  'says so when calendars haven’t been set up',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    expect(await readStatus(send, cookie)).toHaveProperty('kind', 'unavailable');
    const opened = await send('/api/calendar/connect', { cookie });
    expect(opened.headers.get('location')).toBe(FAILED);
    expect(await returnAs(send, cookie)({ code: 'code' })).toBe(FAILED);
    const removed = await send('/api/calendar', { method: 'DELETE', cookie });
    expect(removed.status).toBe(200);
  }),
);
