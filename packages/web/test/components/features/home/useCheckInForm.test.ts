import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import {
  useCheckInForm,
  type CheckInFormOptions,
} from '#src/components/features/home/Today/useCheckInForm.ts';

const TODAY = '2027-01-04';
const LOW = { energy: 'low', minutes: 15, on: TODAY } as const;

const renderForm = (answer?: CheckInFormOptions['answer']) => {
  const save = vi.fn(() => Promise.resolve('saved' as const));
  return { save, ...renderHook(() => useCheckInForm({ today: TODAY, answer, save })) };
};

it('uses a new time straight away when there is energy to go with it', () => {
  const { save, result } = renderForm(LOW);
  act(() => {
    result.current.startAgain();
  });
  act(() => {
    result.current.setMinutes('30');
  });
  expect(save).toHaveBeenLastCalledWith({ energy: 'low', minutes: 30, on: TODAY });
  expect(result.current).toMatchObject({ current: undefined, minutes: '30' });
  act(() => {
    result.current.setMinutes('');
  });
  expect(save).toHaveBeenLastCalledWith({ energy: 'low', minutes: null, on: TODAY });
});

it.each([
  { when: 'before energy is chosen', answer: undefined },
  { when: 'on a rest day', answer: { ...LOW, energy: 'rest', minutes: null } as const },
])('keeps the time for later $when', ({ answer }) => {
  const { save, result } = renderForm(answer);
  act(() => {
    result.current.setMinutes('30');
  });
  expect(save).not.toHaveBeenCalled();
  expect(result.current.minutes).toBe('30');
});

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
