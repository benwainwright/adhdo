import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/PrivateCache.tsx';
import { useInbox } from '#src/useInbox.ts';
import { stubApi } from '#test/support/stub-api.ts';

const DENTIST = {
  id: '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e',
  text: 'book dentist',
  createdAt: '2026-12-30T12:00:00.000Z',
};

const renderInbox = () => renderHook(useInbox, { wrapper: PrivateCache });

it('loads the inbox after retrying a failure', async () => {
  const api = stubApi({ 'GET /api/inbox': [{ error: 'Broken' }, 503] });
  const { result } = renderInbox();
  expect(result.current.state.kind).toBe('loading');
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/inbox', [{ items: [DENTIST] }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: [DENTIST] });
  });
});

it('shows a captured item at once, and only once after the list includes it', async () => {
  const api = stubApi({
    'GET /api/inbox': [{ items: [] }],
    'POST /api/inbox': [DENTIST, 201],
  });
  const { result } = renderInbox();
  await waitFor(() => {
    expect(result.current.state.kind).toBe('ready');
  });
  let saving: Promise<void> | undefined;
  act(() => {
    saving = result.current.add('book dentist');
  });
  expect(result.current.captured).toMatchObject([{ text: 'book dentist', status: 'saving' }]);
  const [entry] = result.current.captured;
  api.answer('GET /api/inbox', [{ items: [{ ...DENTIST, id: entry?.id }] }]);
  await act(async () => saving);
  expect(result.current.notice).toBe('Saved to your inbox.');
  await waitFor(() => {
    expect(result.current.state).toMatchObject({ data: [{ text: 'book dentist' }] });
  });
  expect(result.current.captured).toEqual([]);
});

it('lists an item that was saved while the inbox was still loading', async () => {
  const api = stubApi({
    'GET /api/inbox': [{ items: [DENTIST] }],
    'POST /api/inbox': [DENTIST, 201],
  });
  const slow = Promise.withResolvers<Response>();
  api.fetch.mockImplementationOnce(() => slow.promise);
  const { result } = renderInbox();
  act(() => {
    void result.current.add('book dentist');
  });
  await waitFor(() => {
    expect(result.current.notice).toBe('Saved to your inbox.');
  });
  await act(async () => {
    slow.resolve(Response.json({ items: [] }));
    await slow.promise;
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', data: [DENTIST] });
  });
});

it('keeps items that couldn’t be saved, and saves one again under the same ID', async () => {
  const api = stubApi({ 'POST /api/inbox': [{ error: 'Broken' }, 503] });
  const { result } = renderInbox();
  await act(() => result.current.add('book dentist'));
  expect(result.current.notice).toBe('Couldn’t save that. It’s still here, so you can try again.');
  api.answer('POST /api/inbox', [DENTIST, 201]);
  await act(() => result.current.add('clean bathroom'));
  const [bathroom, dentist] = result.current.captured;
  if (!bathroom || !dentist) {
    throw new Error('Expected both captured items');
  }
  expect(bathroom).toMatchObject({ text: 'clean bathroom', status: 'saved' });
  expect(dentist).toMatchObject({ text: 'book dentist', status: 'failed' });
  await act(() => result.current.saveAgain(dentist));
  expect(result.current.captured).toEqual([bathroom, { ...dentist, status: 'saved' }]);
});

it('keeps an item when the connection drops', async () => {
  stubApi({ 'GET /api/inbox': [{ items: [] }] });
  const { result } = renderInbox();
  await act(() => result.current.add('book dentist'));
  expect(result.current.captured).toMatchObject([{ text: 'book dentist', status: 'failed' }]);
});
