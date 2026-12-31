import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useAccounts } from '#src/data/accounts/useAccounts.ts';
import { ADA, ADMIN, stubApi } from '#test/support/stub-api.ts';

const APPROVAL = `POST /api/accounts/${ADA.id}/approval`;

it('asks for nothing unless the person is an administrator', () => {
  const { fetch } = stubApi({});
  const { result } = renderHook(() => useAccounts(false));
  expect(result.current.state.kind).toBe('loading');
  expect(fetch).not.toHaveBeenCalled();
});

it('loads the accounts after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(() => useAccounts(true));
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/accounts', [{ accounts: [ADMIN, ADA] }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'ready', accounts: [ADMIN, ADA] });
  });
});

it('shows an approval at once, and takes it back if it fails', async () => {
  const api = stubApi({ 'GET /api/accounts': [{ accounts: [ADMIN, ADA] }] });
  const { result } = renderHook(() => useAccounts(true));
  await waitFor(() => {
    expect(result.current.state.kind).toBe('ready');
  });
  const approved = {
    kind: 'ready' as const,
    accounts: [ADMIN, { ...ADA, status: 'active' as const }],
  };
  let failing: Promise<void> | undefined;
  act(() => {
    failing = result.current.approve(ADA);
  });
  expect(result.current.state).toEqual(approved);
  await act(async () => failing);
  expect(result.current.state).toEqual({ kind: 'ready', accounts: [ADMIN, ADA] });
  expect(result.current.notice).toBe('Couldn’t approve ada@example.com. Try again.');
  api.answer(APPROVAL, [{ ...ADA, status: 'active' }]);
  await act(() => result.current.approve(ADA));
  expect(result.current.state).toEqual(approved);
  expect(result.current.notice).toBe('ada@example.com can now sign in.');
});
