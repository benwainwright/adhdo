import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const EVENING = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  energy: 'low',
  minutes: 20,
  on: '2027-01-04',
};
const REST = { id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f', energy: 'rest', on: '2027-01-04' };

it(
  'remembers the latest answer, and an answer sent twice only once',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const answer = (body: unknown) => send('/api/check-ins', { method: 'POST', cookie, body });
    const none = await send('/api/check-ins/latest', { cookie });
    expect(await none.json()).toEqual({ checkIn: null });
    const first = await answer(EVENING);
    expect(first.status).toBe(201);
    expect(await first.json()).toEqual({ ...EVENING, kind: 'energy' });
    await answer(REST);
    const repeated = await answer(EVENING);
    expect(repeated.status).toBe(201);
    const latest = await send('/api/check-ins/latest', { cookie });
    expect(await latest.json()).toEqual({ checkIn: { ...REST, kind: 'energy', minutes: null } });
    const tag = String(latest.headers.get('etag'));
    const unchanged = await send('/api/check-ins/latest', { cookie, tag });
    expect(unchanged.status).toBe(304);
    const recent = await send('/api/check-ins/recent', { cookie });
    expect(await recent.json()).toEqual({
      checkIns: [
        { ...REST, kind: 'energy', minutes: null },
        { ...EVENING, kind: 'energy' },
      ],
    });
    const refused = await answer({ ...REST, energy: 'lazy' });
    expect(refused.status).toBe(400);
  }),
);

it(
  'keeps each person’s answers to themselves',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/check-ins', { method: 'POST', cookie, body: EVENING });
    const taken = await send('/api/check-ins', { method: 'POST', cookie: ada, body: EVENING });
    expect(taken.status).toBe(409);
    const latest = await send('/api/check-ins/latest', { cookie: ada });
    expect(await latest.json()).toEqual({ checkIn: null });
    const recent = await send('/api/check-ins/recent', { cookie: ada });
    expect(await recent.json()).toEqual({ checkIns: [] });
    const signedOut = await send('/api/check-ins/latest');
    expect(signedOut.status).toBe(401);
  }),
);
