import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useResponsibilitySuggestion } from '#src/components/features/home/Today/useResponsibilitySuggestion.ts';
import { CLEANING } from '#stories/sample-data.ts';
import { TODAY } from '#stories/sample-today.ts';

const succeed = () => Promise.resolve('saved' as const);

const renderSuggestion = () => {
  const responsibilities = { update: vi.fn(succeed), complete: vi.fn(succeed) };
  const keepPlace = vi.fn();
  const options = {
    responsibility: CLEANING,
    about: null,
    today: '2027-01-04',
    actions: { ...TODAY.actions, responsibilities },
    skip: vi.fn(),
    keepPlace,
  };
  const { result } = renderHook(() => useResponsibilitySuggestion(options));
  const choose = (label: string) => {
    act(() => {
      result.current.menu.find((action) => action.label === label)?.onPress();
    });
  };
  return { responsibilities, keepPlace, result, choose };
};

it('closes the choice of days once one is chosen', () => {
  const { responsibilities, result, choose } = renderSuggestion();
  choose('Do later');
  expect(result.current.isPuttingOff).toBe(true);
  act(() => {
    result.current.delay('2027-01-05');
  });
  expect(result.current.isPuttingOff).toBe(false);
  const delay = { kind: 'defer', until: '2027-01-05' };
  expect(responsibilities.update).toHaveBeenCalledWith(CLEANING, delay);
});

it('skips until it would next come round', () => {
  const { responsibilities, choose } = renderSuggestion();
  choose('Skip this time');
  const skipped = { kind: 'defer', until: '2027-01-11' };
  expect(responsibilities.update).toHaveBeenCalledWith(CLEANING, skipped);
});

it('keeps its place when finished', () => {
  const { responsibilities, keepPlace, result } = renderSuggestion();
  act(() => {
    result.current.finish();
  });
  expect(keepPlace).toHaveBeenCalled();
  expect(responsibilities.complete).toHaveBeenCalledWith(CLEANING, '2027-01-04');
});
