import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { AccessKeys } from '#src/components/features/settings/AccessKeys/AccessKeys.tsx';
import { KEYS, PHONE_KEY } from '#stories/sample-keys.ts';

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

const READING_KEY = { ...PHONE_KEY, id: 'reading', name: 'Notes app', access: 'read' as const };

it('says what each key can do and when it was used, and removes one', async () => {
  const remove = vi.fn();
  const data = [...KEYS.state.data, READING_KEY];
  render(<AccessKeys {...KEYS} state={{ kind: 'ready', data }} remove={remove} />);
  expect(screen.getByText('Can only add to your inbox, last used Mon 4 Jan.')).toBeVisible();
  expect(
    screen.getByText('Can see and change your tasks and projects, not used yet.'),
  ).toBeVisible();
  expect(screen.getByText(/^Can see your tasks, projects and plan/)).toBeVisible();
  await press('Remove the key for My phone');
  expect(screen.getByText(/^Anything that uses it will stop working/)).toBeVisible();
  await press('Cancel');
  expect(remove).not.toHaveBeenCalled();
  await press('Remove the key for My phone');
  await press('Remove');
  expect(remove).toHaveBeenCalledWith(PHONE_KEY);
});

it('says when there are no keys', () => {
  render(<AccessKeys {...KEYS} state={{ kind: 'ready', data: [] }} />);
  expect(screen.getByText('You haven’t made any keys yet.')).toBeVisible();
});

it('creates a key only once it has a name', async () => {
  const create = vi.fn(() => Promise.resolve());
  render(<AccessKeys {...KEYS} create={create} />);
  await press('Create a key');
  expect(screen.getByText(/^Give the key a name/)).toBeVisible();
  fireEvent.change(screen.getByLabelText('What’s it for?'), { target: { value: ' Claude ' } });
  fireEvent.change(screen.getByLabelText('What can it do?'), { target: { value: 'change' } });
  await press('Create a key');
  expect(create).toHaveBeenCalledWith({ name: 'Claude', access: 'change' });
});

it.each([
  { access: 'capture' as const, address: /adhdo\.example\/api\/inbox/ },
  { access: 'read' as const, address: /adhdo\.example\/api\/mcp/ },
])('shows a new $access key once, with how to use it', async ({ access, address }) => {
  const [copy, close] = [vi.fn(), vi.fn()];
  render(<AccessKeys {...KEYS} created={{ secret: 'shh', access }} copy={copy} close={close} />);
  expect(screen.getByText('shh')).toBeVisible();
  expect(screen.getByText(address)).toBeVisible();
  await press('Copy the key');
  expect(copy).toHaveBeenCalledWith('shh');
  await press('I’ve kept it');
  expect(close).toHaveBeenCalled();
});
