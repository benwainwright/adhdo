import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { MemoryRouter, useLocation } from 'react-router';
import { useLeavePage } from '#src/hooks/useLeavePage.ts';

const FIRST = { pathname: '/tasks/new', key: 'default' };

const renderPage = (entries: (string | typeof FIRST)[]) =>
  renderHook(() => ({ ...useLeavePage('/tasks'), path: useLocation().pathname }), {
    wrapper: ({ children }) => <MemoryRouter initialEntries={entries}>{children}</MemoryRouter>,
  });

it('goes back to where the page was opened from', () => {
  const { result } = renderPage(['/week', '/tasks/new']);
  act(() => {
    result.current.leave();
  });
  expect(result.current.path).toBe('/week');
});

it('goes to the list when the page was opened directly', () => {
  const { result } = renderPage([FIRST]);
  act(() => {
    result.current.leave();
  });
  expect(result.current.path).toBe('/tasks');
});

it('stays until the details are saved', async () => {
  const { result } = renderPage(['/week', '/tasks/new']);
  await act(() => result.current.leaveOnceSaved(Promise.resolve('failed')));
  expect(result.current.path).toBe('/tasks/new');
  await act(() => result.current.leaveOnceSaved(Promise.resolve('saved')));
  expect(result.current.path).toBe('/week');
});
