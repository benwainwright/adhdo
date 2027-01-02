import { renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { usePageTitle } from '#src/components/core/PageHeader/usePageTitle.ts';

it('names the browser tab after the page, until it is left', () => {
  document.title = 'ADHDo';
  const { rerender, unmount } = renderHook(
    (title: string) => {
      usePageTitle(title);
    },
    { initialProps: 'Tasks' },
  );
  expect(document.title).toBe('Tasks · ADHDo');
  rerender('Inbox');
  expect(document.title).toBe('Inbox · ADHDo');
  unmount();
  expect(document.title).toBe('ADHDo');
});
