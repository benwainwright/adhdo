import { act, renderHook } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { useResponsibilityCard } from '#src/components/features/responsibilities/ResponsibilityList/useResponsibilityCard.ts';
import { useResponsibilityList } from '#src/components/features/responsibilities/ResponsibilityList/useResponsibilityList.ts';
import { CLEANING, PLANTS } from '#stories/sample-data.ts';

const TODAY = '2027-01-04';
const succeed = (): Promise<'saved' | 'failed'> => Promise.resolve('saved');

it('separates what is worth doing from what can wait', () => {
  const paused = { ...CLEANING, id: '1', status: 'paused' as const };
  const gone = { ...CLEANING, id: '2', status: 'archived' as const };
  const responsibilities = [gone, PLANTS, paused, CLEANING];
  const options = { responsibilities, today: TODAY, add: succeed };
  const { result } = renderHook(() => useResponsibilityList(options));
  expect(result.current.groups).toEqual([
    { name: 'Worth doing', responsibilities: [CLEANING] },
    { name: 'Not yet', responsibilities: [PLANTS] },
    { name: 'Paused', responsibilities: [paused] },
    { name: 'Deleted', responsibilities: [gone] },
  ]);
});

const renderCard = () => {
  const actions = { update: vi.fn(succeed), complete: vi.fn(succeed), save: vi.fn(succeed) };
  const properties = { responsibility: CLEANING, today: TODAY, actions };
  return { actions, ...renderHook(() => useResponsibilityCard(properties)) };
};

it('closes its panel once it is done or changed', () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('more')();
  });
  act(() => {
    result.current.finish();
  });
  expect(result.current.panel).toBe('none');
  expect(actions.complete).toHaveBeenCalledWith(CLEANING, TODAY);
  act(() => {
    result.current.switchTo('defer')();
  });
  act(() => {
    result.current.run({ kind: 'pause' });
  });
  expect(result.current.panel).toBe('none');
  expect(actions.update).toHaveBeenCalledWith(CLEANING, { kind: 'pause' });
});

it('skips one that is due until it would next come round', () => {
  const { actions, result } = renderCard();
  expect(result.current.isDue).toBe(true);
  act(() => {
    result.current.skip();
  });
  const skipped = { kind: 'defer', until: '2027-01-11' };
  expect(actions.update).toHaveBeenCalledWith(CLEANING, skipped);
});

it('keeps the form open until the edit is saved', async () => {
  const { actions, result } = renderCard();
  act(() => {
    result.current.switchTo('edit')();
  });
  actions.save.mockResolvedValueOnce('failed');
  await act(() => result.current.save(CLEANING));
  expect(result.current.panel).toBe('edit');
  await act(() => result.current.save(CLEANING));
  expect(result.current.panel).toBe('none');
});
