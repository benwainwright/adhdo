import { act, render, renderHook, screen, within } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { Notice } from '#src/components/core/Notice/Notice.tsx';
import { NoticeArea } from '#src/components/core/NoticeArea/NoticeArea.tsx';
import { useNoticeArea } from '#src/components/core/NoticeArea/useNoticeArea.ts';

it('remembers the element that notices belong in', () => {
  const { result } = renderHook(useNoticeArea);
  expect(result.current.place).toBeNull();
  const place = document.createElement('div');
  act(() => {
    result.current.setPlace(place);
  });
  expect(result.current.place).toBe(place);
});

it('moves a notice out of the content that shows it', () => {
  render(
    <NoticeArea>
      <main>
        <Notice text="Saved." />
      </main>
    </NoticeArea>,
  );
  expect(screen.getByText('Saved.')).toBeVisible();
  expect(within(screen.getByRole('main')).queryByText('Saved.')).toBeNull();
});
