import { act, renderHook, waitFor } from '@testing-library/react';
import type { Responsibility, ResponsibilityChange } from '@starter/core';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/PrivateCache.tsx';
import { useResponsibilities } from '#src/useResponsibilities.ts';
import { useResponsibilityActions } from '#src/useResponsibilityActions.ts';
import { CLEANING, PLANTS } from '#stories/sample-data.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

const useBoth = () => ({ all: useResponsibilities(), ...useResponsibilityActions() });

const renderAll = async (answers: Parameters<typeof stubApi>[0] = {}) => {
  const api = stubApi({
    'GET /api/responsibilities': [{ responsibilities: [CLEANING, PLANTS] }],
    ...answers,
  });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.all.state.kind).toBe('ready');
  });
  return { api, result };
};

it('shows responsibilities after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.all.state.kind).toBe('failed');
  });
  api.answer('GET /api/responsibilities', [{ responsibilities: [PLANTS] }]);
  act(() => {
    result.current.all.retry();
  });
  await waitFor(() => {
    expect(result.current.all.state).toEqual({ kind: 'ready', data: [PLANTS] });
  });
});

const CASES: {
  responsibility: Responsibility;
  change: ResponsibilityChange;
  notice: RegExp;
  reverse: ResponsibilityChange;
}[] = [
  {
    responsibility: CLEANING,
    change: { kind: 'pause' },
    notice: /^Paused/,
    reverse: { kind: 'defer', until: null },
  },
  {
    responsibility: { ...CLEANING, status: 'paused' },
    change: { kind: 'resume' },
    notice: /^Back/,
    reverse: { kind: 'pause' },
  },
  {
    responsibility: { ...CLEANING, status: 'archived' },
    change: { kind: 'resume' },
    notice: /^Back/,
    reverse: { kind: 'archive' },
  },
  {
    responsibility: { ...CLEANING, deferredUntil: '2027-01-08' },
    change: { kind: 'archive' },
    notice: /^Deleted/,
    reverse: { kind: 'defer', until: '2027-01-08' },
  },
  {
    responsibility: CLEANING,
    change: { kind: 'defer', until: '2027-01-11' },
    notice: /back on Mon 11 Jan/,
    reverse: { kind: 'defer', until: null },
  },
];

it.each(CASES)('can undo $change.kind on one that is $responsibility.status', async (example) => {
  const { responsibility, change, notice, reverse } = example;
  const { api, result } = await renderAll({
    [`POST /api/responsibilities/${responsibility.id}/changes`]: [responsibility],
  });
  await act(() => result.current.actions.update(responsibility, change));
  expect(result.current.notice.text).toMatch(notice);
  act(() => {
    result.current.notice.undo?.();
  });
  await waitFor(() => {
    expect(readSent(api, 'POST')).toEqual([change, reverse]);
    expect(result.current.notice.text).not.toBe('');
  });
});

it('counts from the day it was done, and takes the same completion back', async () => {
  const { api, result } = await renderAll();
  api.fetch.mockImplementation(() => Promise.resolve(Response.json(CLEANING)));
  await act(() => result.current.actions.complete(CLEANING, '2027-01-04'));
  expect(result.current.notice.text).toBe('Done. Nice one.');
  expect(readSent(api, 'PUT')).toEqual([{ on: '2027-01-04' }]);
  act(() => {
    result.current.notice.undo?.();
  });
  await waitFor(() => {
    expect(result.current.notice.text).toBe('Not done after all.');
  });
  const writes = api.fetch.mock.calls.filter(([, init]) => init?.method !== 'GET');
  const [completed, removed] = writes.filter(([, init]) => init?.method !== undefined);
  expect(removed?.[1]?.method).toBe('DELETE');
  expect(removed?.[0]).toBe(completed?.[0]);
});

it('puts a completion back if it couldn’t be saved', async () => {
  const { api, result } = await renderAll();
  const request = Promise.withResolvers<Response>();
  api.fetch.mockImplementationOnce(() => request.promise);
  let saving: Promise<string> | undefined;
  act(() => {
    saving = result.current.actions.complete(CLEANING, '2027-01-04');
  });
  await waitFor(() => {
    expect(result.current.all.state).toMatchObject({
      data: [{ lastDoneOn: '2027-01-04' }, PLANTS],
    });
  });
  await act(async () => {
    request.resolve(Response.json({}, { status: 500 }));
    expect(await saving).toBe('failed');
  });
  expect(result.current.all.state).toMatchObject({ data: [CLEANING, PLANTS] });
});

const details = {
  title: 'Mop the floor',
  intervalDays: 14,
  estimateMinutes: null,
  effort: 'low',
  lastDoneOn: null,
} as const;

it('adds the same responsibility again when an answer was lost', async () => {
  const { api, result } = await renderAll();
  await act(() => result.current.add(details));
  api.answer('POST /api/responsibilities', [CLEANING, 201]);
  await act(() => result.current.add(details));
  const [first, again] = readSent(api, 'POST');
  expect(again).toEqual(first);
});

it('edits and adds responsibilities', async () => {
  const { api, result } = await renderAll({
    [`PUT /api/responsibilities/${CLEANING.id}`]: [CLEANING],
    'POST /api/responsibilities': [CLEANING, 201],
  });
  await act(() => result.current.actions.save(CLEANING, details));
  expect(result.current.notice.text).toBe('Saved.');
  await act(() => result.current.add(details));
  expect(result.current.notice.text).toBe('Added to your responsibilities.');
  expect(readSent(api, 'POST')).toEqual([{ ...details, id: expect.any(String) as unknown }]);
});
