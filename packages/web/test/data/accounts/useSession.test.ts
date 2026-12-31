import { act, renderHook, waitFor } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useSession } from '#src/data/accounts/useSession.ts';
import { ADA, stubApi } from '#test/support/stub-api.ts';
import { ENDPOINT, stubPush } from '#test/support/stub-push.ts';

const CREDENTIALS = { email: ADA.email, password: 'a long password' };

async function signedOut() {
  const api = stubApi({ 'GET /api/session': [{ user: null }] });
  const { result } = renderHook(useSession);
  expect(result.current.state.kind).toBe('loading');
  await waitFor(() => {
    expect(result.current.state.kind).toBe('signedOut');
  });
  return { api, result };
}

it('finds who is already signed in, after retrying a failure', async () => {
  const api = stubApi({});
  const { result } = renderHook(useSession);
  await waitFor(() => {
    expect(result.current.state.kind).toBe('failed');
  });
  api.answer('GET /api/session', [{ user: ADA }]);
  act(() => {
    result.current.retry();
  });
  await waitFor(() => {
    expect(result.current.state).toEqual({ kind: 'signedIn', user: ADA });
  });
});

it('explains why signing in was refused, and stays signed out', async () => {
  const { api, result } = await signedOut();
  const signIn = () => act(() => result.current.signIn(CREDENTIALS));
  expect(await signIn()).toBe('failed');
  api.answer('POST /api/session', [{ error: 'Wrong' }, 401]);
  expect(await signIn()).toBe('refused');
  api.answer('POST /api/session', [{ error: 'Pending' }, 403]);
  expect(await signIn()).toBe('pending');
  api.answer('POST /api/session', [{ error: 'Broken' }, 500]);
  expect(await signIn()).toBe('failed');
  expect(result.current.state.kind).toBe('signedOut');
});

it('signs in and out, saying so when signing out fails', async () => {
  const { api, result } = await signedOut();
  api.answer('POST /api/session', [{ user: ADA }]);
  await act(() => result.current.signIn(CREDENTIALS));
  expect(result.current.state).toEqual({ kind: 'signedIn', user: ADA });
  await act(() => result.current.signOut());
  expect(result.current.hasFailedToSignOut).toBe(true);
  expect(result.current.state.kind).toBe('signedIn');
  const { browser } = stubPush({ endpoint: ENDPOINT });
  api.answer('DELETE /api/session', [{ user: null }]);
  await act(() => result.current.signOut());
  expect(browser.subscription).toBeUndefined();
  expect(result.current.hasFailedToSignOut).toBe(false);
  expect(result.current.state.kind).toBe('signedOut');
});

it('reports how registering went', async () => {
  const { api, result } = await signedOut();
  expect(await result.current.register(CREDENTIALS)).toBe('failed');
  api.answer('POST /api/registrations', [{ error: 'Invalid' }, 400]);
  expect(await result.current.register(CREDENTIALS)).toBe('failed');
  api.answer('POST /api/registrations', [{ error: 'Taken' }, 409]);
  expect(await result.current.register(CREDENTIALS)).toBe('taken');
  api.answer('POST /api/registrations', [{ status: 'pending' }, 201]);
  expect(await result.current.register(CREDENTIALS)).toBe('registered');
  expect(result.current.state.kind).toBe('signedOut');
});
