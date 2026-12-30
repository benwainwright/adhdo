import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { fetchApi } from '#src/client.ts';
import { App } from '#src/App.tsx';
import { ADA, ADMIN, stubApi } from '#test/support/stub-api.ts';

it('signs a member in, retries a failed greeting and signs out', async () => {
  const api = stubApi({
    'GET /api/session': [{ user: null }],
    'POST /api/session': [{ user: { ...ADA, status: 'active' } }],
    'DELETE /api/session': [{ user: null }],
    'GET /api/greeting': [{ error: 'Missing greeting' }, 503],
    'GET /api/settings': [{ heading: 'Dashboard' }],
    'GET /api/inbox': [{ items: [] }],
  });
  render(<App />);
  await userEvent.type(await screen.findByLabelText('Email'), ADA.email);
  await userEvent.type(screen.getByLabelText('Password'), 'a long password');
  expect(api.fetch).toHaveBeenCalledTimes(1);
  await userEvent.click(screen.getByRole('button', { name: 'Sign in' }));
  expect(await screen.findByRole('alert')).toHaveTextContent('Couldn’t load the greeting');
  expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeVisible();
  expect(screen.queryByRole('heading', { name: 'Accounts' })).toBeNull();
  expect(api.fetch).toHaveBeenCalledWith(
    expect.stringContaining('/api/greeting'),
    expect.objectContaining({ cache: 'no-cache' }),
  );
  api.answer('GET /api/greeting', [{ message: 'Hello' }]);
  await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Hello')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Sign out' }));
  expect(await screen.findByRole('heading', { name: 'Sign in' })).toBeVisible();
  expect(screen.queryByText('Hello')).toBeNull();
});

it('lets an administrator approve an account', async () => {
  stubApi({
    'GET /api/session': [{ user: ADMIN }],
    'GET /api/greeting': [{ message: 'Hello' }],
    'GET /api/settings': [{ heading: 'Dashboard' }],
    'GET /api/accounts': [{ accounts: [ADMIN, ADA] }],
    [`POST /api/accounts/${ADA.id}/approval`]: [{ ...ADA, status: 'active' }],
  });
  render(<App />);
  await userEvent.click(await screen.findByRole('button', { name: 'Approve ada@example.com' }));
  expect(await screen.findByText('ada@example.com can now sign in.')).toBeVisible();
  expect(screen.getAllByText('Active')).toHaveLength(2);
});

it('captures a thought, and lets one that couldn’t be saved be saved again', async () => {
  const api = stubApi({
    'GET /api/session': [{ user: { ...ADA, status: 'active' } }],
    'GET /api/greeting': [{ message: 'Hello' }],
    'GET /api/settings': [{ heading: 'Dashboard' }],
    'GET /api/inbox': [{ items: [] }],
  });
  render(<App />);
  const field = await screen.findByLabelText('What’s on your mind?');
  await userEvent.type(field, 'book dentist{Enter}');
  expect(field).toHaveValue('');
  const saveAgain = await screen.findByRole('button', { name: 'Save again: book dentist' });
  api.answer('POST /api/inbox', [{}, 201]);
  await userEvent.click(saveAgain);
  expect(await screen.findByText('Saved to your inbox.')).toBeVisible();
  expect(screen.getByText('book dentist')).toBeVisible();
});

it('preserves write options and explicit cache policies', async () => {
  const fetch = vi.fn().mockResolvedValue(Response.json({}));
  vi.stubGlobal('fetch', fetch);
  await fetchApi('/api/example');
  expect(fetch).toHaveBeenCalledWith('/api/example', { cache: 'no-cache' });
  const request = new Request('https://example.test/', { method: 'PUT' });
  await fetchApi(request);
  expect(fetch).toHaveBeenCalledWith(request, {});
  await fetchApi('/api/example', { method: 'POST' });
  expect(fetch).toHaveBeenCalledWith('/api/example', { method: 'POST' });
  await fetchApi('/api/example', { method: 'GET', cache: 'no-store' });
  expect(fetch).toHaveBeenCalledWith('/api/example', { method: 'GET', cache: 'no-store' });
});
