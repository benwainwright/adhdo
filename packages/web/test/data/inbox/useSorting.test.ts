import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { PrivateCache } from '#src/app/PrivateCache.tsx';
import { useSorting } from '#src/data/inbox/useSorting.ts';
import { BATHROOM, DENTIST } from '#stories/sample-data.ts';
import { stubApi } from '#test/support/stub-api.ts';

it('loads the notes after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(useSorting, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.notes.kind).toBe('failed');
  });
  api.answer('GET /api/notes', [{ items: [BATHROOM] }]);
  act(() => {
    result.current.retryNotes();
  });
  await waitFor(() => {
    expect(result.current.notes).toEqual({ kind: 'ready', data: [BATHROOM] });
  });
});

it.each([
  { kind: 'note', notice: 'Kept as a note.' },
  { kind: 'discarded', notice: 'Deleted.' },
] as const)('sorts an item as $kind and takes it back', async ({ kind, notice }) => {
  const path = `PUT /api/inbox/${DENTIST.id}/outcome`;
  const api = stubApi({
    'GET /api/notes': [{ items: [DENTIST] }],
    [path]: [{ kind }],
  });
  const { result } = renderHook(useSorting, { wrapper: PrivateCache });
  await waitFor(() => {
    expect(result.current.notes.kind).toBe('ready');
  });
  await act(() => result.current.sort(DENTIST, { kind }));
  expect(result.current.notice.text).toBe(notice);
  act(() => {
    result.current.notice.undo?.();
  });
  await waitFor(() => {
    expect(result.current.notice.text).toBe('Back in your inbox.');
  });
  expect(result.current.notice.undo).toBeUndefined();
  expect(api.fetch.mock.calls.filter(([, init]) => init?.method === 'PUT')).toHaveLength(2);
});
