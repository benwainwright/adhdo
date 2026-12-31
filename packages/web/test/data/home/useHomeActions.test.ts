import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useCheckIn } from '#src/data/home/useCheckIn.ts';
import { useHomeActions } from '#src/data/home/useHomeActions.ts';
import { readSent } from '#test/support/read-sent.ts';
import { stubApi } from '#test/support/stub-api.ts';

const useBoth = () => ({ checkIn: useCheckIn(), ...useHomeActions() });

const renderActions = async () => {
  const api = stubApi({ 'GET /api/check-ins/latest': [{ checkIn: null }] });
  const { result } = renderHook(useBoth, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.checkIn.state.kind).toBe('ready');
  });
  return { api, result };
};

it.each([
  { energy: 'low', notice: 'Thanks. Here’s what might fit.' },
  { energy: 'rest', notice: 'Enjoy the rest.' },
] as const)('saves an answer of $energy', async ({ energy, notice }) => {
  const { api, result } = await renderActions();
  api.answer('POST /api/check-ins', [{}, 201]);
  const answer = { energy, minutes: null, on: '2027-01-04' };
  await act(() => result.current.actions.answer(answer));
  expect(result.current.notice.text).toBe(notice);
  const id = expect.any(String) as unknown;
  expect(readSent(api, 'POST')).toEqual([{ ...answer, id, kind: 'energy' }]);
});

it('goes back to the question if the answer couldn’t be saved', async () => {
  const { api, result } = await renderActions();
  const request = Promise.withResolvers<Response>();
  api.fetch.mockImplementationOnce(() => request.promise);
  let saving: Promise<string> | undefined;
  act(() => {
    saving = result.current.actions.answer({ energy: 'high', minutes: 30, on: '2027-01-04' });
  });
  await waitFor(() => {
    expect(result.current.checkIn.state).toMatchObject({ data: { energy: 'high', minutes: 30 } });
  });
  await act(async () => {
    request.resolve(Response.json({}, { status: 500 }));
    expect(await saving).toBe('failed');
  });
  expect(result.current.checkIn.state).toEqual({ kind: 'ready', data: null });
});
