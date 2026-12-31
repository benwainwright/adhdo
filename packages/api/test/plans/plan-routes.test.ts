import { expect, it } from 'bun:test';
import { ADA, ADMIN, withAccounts } from '#test/support/accounts-app.ts';

const OBJECTIVE = { kind: 'task', id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e' };
const UNCHECKED = { checkedOn: null, carried: [] };
const STEADY = {
  mode: 'steady',
  objectives: [OBJECTIVE],
  reflection: 'Mornings went well',
  ...UNCHECKED,
};
const EMPTY = { mode: 'recovery', objectives: [], reflection: '', ...UNCHECKED };

it(
  'remembers how the week turned out, for planning the next one',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const answered = { ...STEADY, checkedOn: '2027-01-08', carried: [OBJECTIVE.id] };
    await send('/api/plans/2027-01-04', { method: 'PUT', cookie, body: answered });
    const latest = await send('/api/plans/latest', { cookie });
    expect(await latest.json()).toEqual({ plan: { ...answered, week: '2027-01-04' } });
    const { checkedOn: _checkedOn, carried: _carried, ...older } = STEADY;
    const saved = await send('/api/plans/2027-01-11', { method: 'PUT', cookie, body: older });
    expect(await saved.json()).toEqual({ ...STEADY, week: '2027-01-11' });
  }),
);

it(
  'keeps one plan for each week, which can be changed or left empty',
  withAccounts(async ({ cookieFor, send }) => {
    const cookie = await cookieFor(ADMIN);
    const save = (week: string, body: unknown) =>
      send(`/api/plans/${week}`, { method: 'PUT', cookie, body });
    const readLatest = async () => {
      const response = await send('/api/plans/latest', { cookie });
      return { body: await response.json(), tag: String(response.headers.get('etag')) };
    };
    const none = await readLatest();
    expect(none.body).toEqual({ plan: null });
    const saved = await save('2027-01-04', STEADY);
    expect(saved.status).toBe(200);
    expect(await saved.json()).toEqual({ ...STEADY, week: '2027-01-04' });
    await save('2027-01-04', EMPTY);
    await save('2026-12-28', STEADY);
    const latest = await readLatest();
    expect(latest.body).toEqual({ plan: { ...EMPTY, week: '2027-01-04' } });
    const unchanged = await send('/api/plans/latest', { cookie, tag: latest.tag });
    expect(unchanged.status).toBe(304);
    const tuesday = await save('2027-01-05', STEADY);
    expect(tuesday.status).toBe(400);
    const strange = await save('2027-01-04', { ...STEADY, mode: 'heroic' });
    expect(strange.status).toBe(400);
  }),
);

it(
  'keeps each person’s plan to themselves',
  withAccounts(async ({ approveAda, cookieFor, send }) => {
    await approveAda();
    const cookie = await cookieFor(ADMIN);
    const ada = await cookieFor(ADA);
    await send('/api/plans/2027-01-04', { method: 'PUT', cookie, body: STEADY });
    const own = await send('/api/plans/latest', { cookie: ada });
    expect(await own.json()).toEqual({ plan: null });
    await send('/api/plans/2027-01-04', { method: 'PUT', cookie: ada, body: EMPTY });
    const kept = await send('/api/plans/latest', { cookie });
    expect(await kept.json()).toEqual({ plan: { ...STEADY, week: '2027-01-04' } });
    const signedOut = await send('/api/plans/latest');
    expect(signedOut.status).toBe(401);
  }),
);
