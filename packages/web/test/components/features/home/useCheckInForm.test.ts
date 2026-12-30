import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useCheckInForm } from '#src/components/features/home/Today/useCheckInForm.ts';

const TODAY = '2027-01-04';
const LOW = { energy: 'low', minutes: 15, on: TODAY } as const;

const renderForm = (answer?: typeof LOW) => {
  const save = vi.fn(() => Promise.resolve('saved' as const));
  return { save, ...renderHook(() => useCheckInForm({ today: TODAY, answer, save })) };
};

it('answers with the energy and, when given, the time', () => {
  const { save, result } = renderForm();
  act(() => {
    result.current.choose('high')();
  });
  expect(save).toHaveBeenLastCalledWith({ energy: 'high', minutes: null, on: TODAY });
  act(() => {
    result.current.setMinutes('60');
  });
  act(() => {
    result.current.choose('medium')();
  });
  expect(save).toHaveBeenLastCalledWith({ energy: 'medium', minutes: 60, on: TODAY });
  act(() => {
    result.current.choose('rest')();
  });
  expect(save).toHaveBeenLastCalledWith({ energy: 'rest', minutes: null, on: TODAY });
});

it('asks again only when the answer is being changed', () => {
  const { result } = renderForm(LOW);
  expect(result.current).toMatchObject({ current: LOW, minutes: '15' });
  act(() => {
    result.current.startAgain();
  });
  expect(result.current.current).toBeUndefined();
  act(() => {
    result.current.choose('high')();
  });
  expect(result.current.current).toEqual(LOW);
});
