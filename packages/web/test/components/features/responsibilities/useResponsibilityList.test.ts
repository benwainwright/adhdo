import { renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useResponsibilityList } from '#src/components/features/responsibilities/ResponsibilityList/useResponsibilityList.ts';
import { CLEANING, PLANTS } from '#stories/sample-data.ts';

const add = () => Promise.resolve('saved' as const);

it('separates what is worth doing from what can wait', () => {
  const paused = { ...CLEANING, id: '1', status: 'paused' as const };
  const gone = { ...CLEANING, id: '2', status: 'archived' as const };
  const responsibilities = [gone, PLANTS, paused, CLEANING];
  const options = { responsibilities, today: '2027-01-04', add };
  const { result } = renderHook(() => useResponsibilityList(options));
  expect(result.current.groups).toEqual([
    { name: 'Worth doing', responsibilities: [CLEANING] },
    { name: 'Not yet', responsibilities: [PLANTS] },
    { name: 'Paused', responsibilities: [paused] },
    { name: 'Deleted', responsibilities: [gone] },
  ]);
});
