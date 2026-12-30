import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useCaptureForm } from '#src/components/features/inbox/Capture/useCaptureForm.ts';

it('hands over the text and clears the field for the next one', () => {
  const add = vi.fn();
  const { result } = renderHook(() => useCaptureForm(add));
  act(() => {
    result.current.setText(' book dentist ');
  });
  act(() => {
    result.current.submit();
  });
  expect(add).toHaveBeenCalledWith('book dentist');
  expect(result.current.text).toBe('');
});

it('ignores a field that holds only spaces', () => {
  const add = vi.fn();
  const { result } = renderHook(() => useCaptureForm(add));
  act(() => {
    result.current.setText('  ');
  });
  act(() => {
    result.current.submit();
  });
  expect(add).not.toHaveBeenCalled();
});
