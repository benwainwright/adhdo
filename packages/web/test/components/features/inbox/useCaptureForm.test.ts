import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useCaptureForm } from '#src/components/features/inbox/Capture/useCaptureForm.ts';

const renderForm = (start?: Parameters<typeof useCaptureForm>[1]) => {
  const add = vi.fn();
  return { add, ...renderHook(() => useCaptureForm(add, start)) };
};

const write = async (result: ReturnType<typeof renderForm>['result'], text: string) => {
  act(() => {
    result.current.open();
  });
  act(() => {
    result.current.setText(text);
  });
  await act(() => result.current.submit());
};

it('hands over the text, then clears the field and gets out of the way', async () => {
  const { add, result } = renderForm();
  expect(result.current.isOpen).toBe(false);
  await write(result, ' book dentist ');
  expect(add).toHaveBeenCalledWith('book dentist');
  expect(result.current).toMatchObject({ text: '', isOpen: false });
});

it('ignores a field that holds only spaces', async () => {
  const { add, result } = renderForm();
  await write(result, '  ');
  expect(add).not.toHaveBeenCalled();
  expect(result.current.isOpen).toBe(true);
});

it('keeps a half-written thought when it is closed', () => {
  const { result } = renderForm();
  act(() => {
    result.current.setText('book den');
  });
  act(() => {
    result.current.leave();
  });
  expect(result.current).toMatchObject({ text: 'book den', isOpen: false });
});

it('opens by itself with what another app shared', () => {
  const { result } = renderForm({ text: 'Soup', isAsked: true });
  expect(result.current).toMatchObject({ text: 'Soup', isOpen: true });
});
