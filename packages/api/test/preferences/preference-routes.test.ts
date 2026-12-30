import { preferences, USUAL_PREFERENCES } from '@starter/core';
import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

it(
  'starts with usual preferences, and keeps each person’s own',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    const readChoices = async (as: string) => {
      const response = await send('/api/preferences', { cookie: as });
      return response.json();
    };
    expect(await readChoices(cookie)).toEqual(USUAL_PREFERENCES);
    const choices = preferences.parse({ activeProjects: 2, weeklyDay: null });
    const save = (body: unknown) => send('/api/preferences', { method: 'PUT', cookie, body });
    const saved = await save(choices);
    expect(await saved.json()).toEqual(choices);
    await save({ ...choices, activeProjects: 4 });
    expect(await readChoices(cookie)).toEqual({ ...choices, activeProjects: 4 });
    expect(await readChoices(ada)).toEqual(USUAL_PREFERENCES);
    expect(await save({ activeProjects: 0 })).toHaveProperty('status', 400);
    expect(await send('/api/preferences')).toHaveProperty('status', 401);
  }),
);

it(
  'sends preferences again only once they change',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const first = await send('/api/preferences', { cookie });
    const tag = String(first.headers.get('etag'));
    expect(await send('/api/preferences', { cookie, tag })).toHaveProperty('status', 304);
    const body = preferences.parse({ activeProjects: 2 });
    await send('/api/preferences', { method: 'PUT', cookie, body });
    expect(await send('/api/preferences', { cookie, tag })).toHaveProperty('status', 200);
  }),
);
