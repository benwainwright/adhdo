import { CALENDAR_DAYS } from '@starter/core';
import { z } from 'zod';
import { HttpStatus } from '#src/http-status.ts';
import type {
  CalendarProvider,
  ConsentRequest,
  EventsAnswer,
  TokenGrant,
} from './calendar-provider.ts';
import { EVENT_FIELDS, googleEvents, listBusyTimes } from './google-events.ts';

interface GoogleClient {
  readonly clientId: string;
  readonly clientSecret: string;
  readonly redirectUri: string;
  readonly send: (url: string, init: RequestInit) => Promise<Response>;
}

const CONSENT_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const REVOKE_URL = 'https://oauth2.googleapis.com/revoke';
const EVENTS_URL = 'https://www.googleapis.com/calendar/v3/calendars/primary/events';
const SCOPE = 'https://www.googleapis.com/auth/calendar.events.readonly';
const LONGEST_WAIT_MS = 4000;
const DAY_MS = 86_400_000;
const MOST_EVENTS = '2500';

const refreshGrant = z.object({ refresh_token: z.string().min(1) });
const accessGrant = z.object({ access_token: z.string().min(1) });
const refusal = z.object({ error: z.literal('invalid_grant') });

const createForm = (fields: Record<string, string>) => ({
  method: 'POST',
  body: new URLSearchParams(fields),
  signal: AbortSignal.timeout(LONGEST_WAIT_MS),
});

const createTokenForm = (
  { clientId, clientSecret }: GoogleClient,
  fields: Record<string, string>,
) => createForm({ client_id: clientId, client_secret: clientSecret, ...fields });

function buildConsentUrl(
  { clientId, redirectUri }: GoogleClient,
  { state, challenge }: ConsentRequest,
) {
  const query = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: SCOPE,
    access_type: 'offline',
    prompt: 'consent',
    state,
    code_challenge: challenge,
    code_challenge_method: 'S256',
  });
  return `${CONSENT_URL}?${query.toString()}`;
}

function buildEventsUrl(now: Date) {
  const query = new URLSearchParams({
    timeMin: now.toISOString(),
    timeMax: new Date(now.getTime() + CALENDAR_DAYS * DAY_MS).toISOString(),
    singleEvents: 'true',
    maxResults: MOST_EVENTS,
    fields: EVENT_FIELDS,
  });
  return `${EVENTS_URL}?${query.toString()}`;
}

async function fetchToken(client: GoogleClient, { code, verifier }: TokenGrant) {
  const form = createTokenForm(client, {
    grant_type: 'authorization_code',
    redirect_uri: client.redirectUri,
    code,
    code_verifier: verifier,
  });
  try {
    const response = await client.send(TOKEN_URL, form);
    return refreshGrant.parse(await response.json()).refresh_token;
  } catch {
    return;
  }
}

async function readEvents(response: Response): Promise<EventsAnswer> {
  if (response.status === HttpStatus.Unauthorised) {
    return { kind: 'refused' };
  }
  return response.ok
    ? { kind: 'events', busy: listBusyTimes(googleEvents.parse(await response.json())) }
    : { kind: 'failed' };
}

async function fetchEvents(
  client: GoogleClient,
  { token, now }: { readonly token: string; readonly now: Date },
): Promise<EventsAnswer> {
  const form = createTokenForm(client, { grant_type: 'refresh_token', refresh_token: token });
  try {
    const response = await client.send(TOKEN_URL, form);
    const answer: unknown = await response.json();
    if (refusal.safeParse(answer).success) {
      return { kind: 'refused' };
    }
    const { access_token: access } = accessGrant.parse(answer);
    const events = await client.send(buildEventsUrl(now), {
      headers: { authorization: `Bearer ${access}` },
      signal: AbortSignal.timeout(LONGEST_WAIT_MS),
    });
    return await readEvents(events);
  } catch {
    return { kind: 'failed' };
  }
}

async function removeAccess({ send }: GoogleClient, token: string) {
  try {
    await send(REVOKE_URL, createForm({ token }));
  } catch {
    return;
  }
}

export const createGoogleCalendar = (client: GoogleClient): CalendarProvider => ({
  buildConsentUrl: (request) => buildConsentUrl(client, request),
  fetchToken: (grant) => fetchToken(client, grant),
  fetchEvents: (token, now) => fetchEvents(client, { token, now }),
  removeAccess: (token) => removeAccess(client, token),
});
