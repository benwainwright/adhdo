import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { MemoryRouter, useNavigate } from 'react-router';
import { useFreshStart } from '#src/components/domain/navigation/AppFrame/useFreshStart.ts';

it('starts each page at the top, but leaves the place alone when going back', () => {
  const scrollTo = vi.fn();
  vi.stubGlobal('scrollTo', scrollTo);
  const { result } = renderHook(
    () => {
      useFreshStart();
      return useNavigate();
    },
    { wrapper: MemoryRouter },
  );
  expect(scrollTo).not.toHaveBeenCalled();
  act(() => {
    void result.current('/tasks');
  });
  expect(scrollTo).toHaveBeenCalledWith(0, 0);
  act(() => {
    void result.current(-1);
  });
  expect(scrollTo).toHaveBeenCalledTimes(1);
});
