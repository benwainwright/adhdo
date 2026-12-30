import { expect, it, vi } from 'bun:test';
import { createGoogleCalendar } from '#src/calendar/google-calendar.ts';
import { readCalendarSource } from '#src/calendar/read-calendar-source.ts';

const NOW = new Date('2027-01-05T18:00:00.000Z');

const connectTo = (...answers: (() => Promise<Response>)[]) => {
  const waiting = [...answers];
  const send = vi.fn((_url: string, _init: RequestInit) => {
    const answer = waiting.shift();
    return answer ? answer() : Promise.reject(new Error('offline'));
  });
  const client = { clientId: 'id', clientSecret: 'secret', redirectUri: 'https://adhdo.test/back' };
  return { send, google: createGoogleCalendar({ ...client, send }) };
};

const answerWith =
  (body: unknown, status = 200) =>
  () =>
    Promise.resolve(Response.json(body, { status }));

const ACCESS = answerWith({ access_token: 'access' });

const at = (start: string, end: string) => ({
  start: { dateTime: `2027-01-05T${start}:00Z` },
  end: { dateTime: `2027-01-05T${end}:00Z` },
});

it('asks only to read events, in a way that can be renewed', () => {
  const { google } = connectTo();
  const url = new URL(google.buildConsentUrl({ state: 'state', challenge: 'challenge' }));
  expect(url.origin).toBe('https://accounts.google.com');
  expect(Object.fromEntries(url.searchParams)).toMatchObject({
    scope: 'https://www.googleapis.com/auth/calendar.events.readonly',
    redirect_uri: 'https://adhdo.test/back',
    access_type: 'offline',
    code_challenge: 'challenge',
    code_challenge_method: 'S256',
    state: 'state',
  });
});

it('swaps a code for a token, or says it couldn’t', async () => {
  const grant = { code: 'code', verifier: 'verifier' };
  const { google, send } = connectTo(
    answerWith({ refresh_token: 'refresh', access_token: 'access' }),
    answerWith({ access_token: 'access' }),
  );
  expect(await google.fetchToken(grant)).toBe('refresh');
  const sent = new Request('https://adhdo.test', send.mock.calls[0]?.[1]);
  const fields = new URLSearchParams(await sent.text());
  expect(Object.fromEntries(fields)).toEqual({
    client_id: 'id',
    client_secret: 'secret',
    grant_type: 'authorization_code',
    redirect_uri: 'https://adhdo.test/back',
    code: 'code',
    code_verifier: 'verifier',
  });
  expect(await google.fetchToken(grant)).toBeUndefined();
  expect(await google.fetchToken(grant)).toBeUndefined();
});

it('keeps titles and times of what someone is really busy with, and asks for nothing more', async () => {
  const items = [
    { summary: 'Dinner', ...at('19:00', '21:00') },
    { ...at('08:00', '09:00') },
    { summary: 'Holiday', start: { date: '2027-07-06' }, end: { date: '2027-07-07' } },
    { summary: 'Reminder', transparency: 'transparent', ...at('10:00', '11:00') },
    { summary: 'Called off', status: 'cancelled', ...at('10:00', '11:00') },
    { summary: 'At home', eventType: 'workingLocation', ...at('09:00', '17:00') },
    {
      summary: 'Declined',
      attendees: [{ responseStatus: 'accepted' }, { self: true, responseStatus: 'declined' }],
      ...at('12:00', '13:00'),
    },
    {
      summary: 'Accepted',
      attendees: [{ self: true, responseStatus: 'accepted' }],
      ...at('14:00', '15:00'),
    },
    { summary: 'No times' },
  ];
  const { google, send } = connectTo(ACCESS, answerWith({ items }));
  expect(await google.fetchEvents('refresh', NOW)).toEqual({
    kind: 'events',
    busy: [
      {
        title: 'Dinner',
        startsAt: '2027-01-05T19:00:00.000Z',
        endsAt: '2027-01-05T21:00:00.000Z',
      },
      { title: '', startsAt: '2027-01-05T08:00:00.000Z', endsAt: '2027-01-05T09:00:00.000Z' },
      {
        title: 'Holiday',
        startsAt: '2027-07-05T23:00:00.000Z',
        endsAt: '2027-07-06T23:00:00.000Z',
      },
      {
        title: 'Accepted',
        startsAt: '2027-01-05T14:00:00.000Z',
        endsAt: '2027-01-05T15:00:00.000Z',
      },
    ],
  });
  const [url = '', init] = send.mock.calls[1] ?? [];
  const { searchParams } = new URL(url);
  expect(searchParams.get('timeMin')).toBe(NOW.toISOString());
  expect(searchParams.get('timeMax')).toBe('2027-02-02T18:00:00.000Z');
  expect(searchParams.get('fields')).not.toMatch(/description|location|email/);
  expect(init?.headers).toEqual({ authorization: 'Bearer access' });
});

it.each([
  { name: 'access has been withdrawn', answers: [answerWith({ error: 'invalid_grant' }, 400)] },
  { name: 'events are refused', answers: [ACCESS, answerWith({}, 401)] },
])('is refused when $name', async ({ answers }) => {
  const { google } = connectTo(...answers);
  expect(await google.fetchEvents('refresh', NOW)).toEqual({ kind: 'refused' });
});

it.each([
  { name: 'Google can’t be reached', answers: [] },
  { name: 'Google has a problem', answers: [ACCESS, answerWith({}, 500)] },
  { name: 'the answer makes no sense', answers: [answerWith({ error: 'internal' }, 500)] },
])('has only failed for now when $name', async ({ answers }) => {
  const { google } = connectTo(...answers);
  expect(await google.fetchEvents('refresh', NOW)).toEqual({ kind: 'failed' });
});

it('gives access back, without minding if Google can’t be reached', async () => {
  const { google, send } = connectTo(answerWith({}));
  await google.removeAccess('refresh');
  await google.removeAccess('refresh');
  expect(send).toHaveBeenCalledTimes(2);
  expect(send).toHaveBeenCalledWith(
    'https://oauth2.googleapis.com/revoke',
    expect.objectContaining({ method: 'POST' }),
  );
});

it('is only set up once every detail is there', () => {
  const details = {
    GOOGLE_CLIENT_ID: 'id',
    GOOGLE_CLIENT_SECRET: 'secret',
    CALENDAR_SECRET: 'calendar-secret',
    VERCEL_PROJECT_PRODUCTION_URL: 'adhdo.test',
  };
  expect(readCalendarSource({})).toBeUndefined();
  expect(readCalendarSource({ ...details, CALENDAR_SECRET: '' })).toBeUndefined();
  const source = readCalendarSource(details);
  expect(source?.secret).toBe('calendar-secret');
  expect(source?.provider.buildConsentUrl({ state: 'state', challenge: 'challenge' })).toContain(
    encodeURIComponent('https://adhdo.test/api/calendar/callback'),
  );
});
