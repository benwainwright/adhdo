import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { usePanels } from '#src/hooks/usePanels.ts';

it('opens one panel at a time, and closes it when it is chosen again or left', () => {
  const { result } = renderHook(() => usePanels<'edit' | 'more'>());
  const choose = (panel: 'edit' | 'more') => {
    act(() => {
      result.current.switchTo(panel)();
    });
    return result.current.panel;
  };
  expect(result.current.panel).toBe('none');
  expect(choose('more')).toBe('more');
  expect(choose('edit')).toBe('edit');
  expect(choose('edit')).toBe('none');
  choose('more');
  act(() => {
    result.current.leave();
  });
  expect(result.current.panel).toBe('none');
});
