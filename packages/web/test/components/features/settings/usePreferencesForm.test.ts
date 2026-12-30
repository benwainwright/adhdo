import { act, renderHook } from '@testing-library/react';
import { preferences } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { usePreferencesForm } from '#src/components/features/settings/PreferencesForm/usePreferencesForm.ts';

const renderForm = (choices = {}) => {
  const { pausedUntil: _pausedUntil, ...start } = preferences.parse(choices);
  const save = vi.fn(() => Promise.resolve());
  return { start, save, ...renderHook(() => usePreferencesForm({ start, save })) };
};

it.each([{}, { weeklyDay: null, firstMidweekDay: null, secondMidweekDay: null, inboxDay: null }])(
  'saves what was already chosen from %j',
  async (choices) => {
    const { start, save, result } = renderForm(choices);
    await act(() => result.current.submit());
    expect(save).toHaveBeenCalledWith(start);
  },
);

it('asks for both ends of quiet hours', async () => {
  const { save, result } = renderForm();
  act(() => {
    result.current.setValue({ quietUntil: '' });
  });
  await act(() => result.current.submit());
  expect(result.current.problem).toBe('Choose when quiet hours start and end.');
  expect(save).not.toHaveBeenCalled();
});
