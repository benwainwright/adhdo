import { hasText } from '@starter/core';
import type { CalendarSource } from './calendar-provider.ts';
import { createGoogleCalendar } from './google-calendar.ts';

export const CALLBACK_PATH = '/api/calendar/callback';

export function readCalendarSource(
  environment: Readonly<Record<string, string | undefined>>,
): CalendarSource | undefined {
  const clientId = environment['GOOGLE_CLIENT_ID'];
  const clientSecret = environment['GOOGLE_CLIENT_SECRET'];
  const secret = environment['CALENDAR_SECRET'];
  const host = environment['VERCEL_PROJECT_PRODUCTION_URL'];
  return hasText(clientId) && hasText(clientSecret) && hasText(secret) && hasText(host)
    ? {
        secret,
        provider: createGoogleCalendar({
          clientId,
          clientSecret,
          redirectUri: `https://${host}${CALLBACK_PATH}`,
          send: fetch,
        }),
      }
    : undefined;
}
