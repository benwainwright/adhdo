import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useMenuSession } from '#src/data/home/useMenuSession.ts';

const renderSession = () => renderHook(() => useMenuSession()).result;

const BINS = { id: 'bins', minutes: 10 };
const PLANTS = { id: 'plants', minutes: 2 };
const MORNING = { on: '2027-01-04', checkInId: 'morning' };
const EVENING = { ...MORNING, checkInId: 'evening' };

it('remembers what was shown and what was turned down', () => {
  const session = renderSession();
  act(() => {
    session.current.remember(MORNING, { ids: ['one', 'two'], total: 2 });
    session.current.reject('one');
    session.current.reject('three');
  });
  expect(session.current.recall(MORNING)).toMatchObject({ ids: ['one', 'two'], total: 2 });
  expect(session.current.rejected).toEqual(['one', 'three']);
});

it('keeps the day’s total for a different check-in, but not what was shown', () => {
  const session = renderSession();
  act(() => {
    session.current.remember(MORNING, { ids: ['bins'], total: 3 });
    session.current.finish(MORNING, BINS);
    session.current.addMore(MORNING, 5);
    session.current.reject('two');
  });
  const expected = { ids: [], finished: [], total: 5, askedFor: 'morning' };
  expect(session.current.recall(EVENING)).toMatchObject(expected);
  expect(session.current.rejected).toEqual(['two']);
});

it('forgets the total on another day', () => {
  const session = renderSession();
  act(() => {
    session.current.remember(MORNING, { ids: ['bins'], total: 3 });
    session.current.addMore(MORNING, 5);
  });
  const expected = { ids: [], total: null, askedFor: null };
  expect(session.current.recall({ ...MORNING, on: '2027-01-05' })).toMatchObject(expected);
});

it('keeps the same list when nothing has changed', () => {
  const session = renderSession();
  act(() => {
    session.current.remember(MORNING, { ids: ['one'], total: 1 });
  });
  const before = session.current.recall(MORNING);
  act(() => {
    session.current.remember(MORNING, { ids: ['one'], total: 1 });
  });
  expect(session.current.recall(MORNING)).toBe(before);
});

it('remembers each thing that was finished once', () => {
  const session = renderSession();
  act(() => {
    session.current.finish(MORNING, BINS);
    session.current.finish(MORNING, PLANTS);
    session.current.finish(MORNING, PLANTS);
  });
  expect(session.current.recall(MORNING).finished).toEqual([BINS, PLANTS]);
});

it('still knows what was finished after the page is loaded again', () => {
  const before = renderSession();
  act(() => {
    before.current.remember(MORNING, { ids: ['bins', 'plants'], total: 2 });
    before.current.finish(MORNING, BINS);
  });
  expect(renderSession().current.recall(MORNING)).toEqual(before.current.recall(MORNING));
});

it('starts afresh when what was saved makes no sense', () => {
  localStorage.setItem('menu', '{"ids":7}');
  expect(renderSession().current.recall(MORNING).ids).toEqual([]);
});
