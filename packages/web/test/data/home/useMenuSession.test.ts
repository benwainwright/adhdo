import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useMenuSession } from '#src/data/home/useMenuSession.ts';

const renderSession = () => renderHook(() => useMenuSession()).result;

const BINS = { id: 'bins', minutes: 10 };
const PLANTS = { id: 'plants', minutes: 2 };

it('remembers what was shown and what was turned down', () => {
  const session = renderSession();
  act(() => {
    session.current.remember('morning', ['one', 'two']);
    session.current.reject('one');
    session.current.reject('three');
  });
  expect(session.current.recall('morning').ids).toEqual(['one', 'two']);
  expect(session.current.rejected).toEqual(['one', 'three']);
});

it('starts a new list for a different check-in, still without what was turned down', () => {
  const session = renderSession();
  act(() => {
    session.current.remember('morning', ['bins']);
    session.current.finish('morning', BINS);
    session.current.reject('two');
  });
  expect(session.current.recall('evening')).toMatchObject({ ids: [], finished: [] });
  expect(session.current.rejected).toEqual(['two']);
});

it('keeps the same list when nothing has changed', () => {
  const session = renderSession();
  act(() => {
    session.current.remember('morning', ['one']);
  });
  const { ids } = session.current.recall('morning');
  act(() => {
    session.current.remember('morning', ['one']);
  });
  expect(session.current.recall('morning').ids).toBe(ids);
});

it('remembers what was finished, and how long the list was before that', () => {
  const session = renderSession();
  act(() => {
    session.current.remember('morning', ['bins', 'plants', 'sofa']);
    session.current.finish('morning', BINS);
    session.current.remember('morning', ['plants', 'sofa']);
    session.current.finish('morning', PLANTS);
    session.current.finish('morning', PLANTS);
  });
  expect(session.current.recall('morning')).toMatchObject({ size: 3, finished: [BINS, PLANTS] });
  act(() => {
    session.current.refresh('morning');
  });
  expect(session.current.recall('morning')).toMatchObject({
    ids: ['plants', 'sofa'],
    finished: [],
  });
});

it('still knows what was finished after the page is loaded again', () => {
  const before = renderSession();
  act(() => {
    before.current.remember('morning', ['bins', 'plants']);
    before.current.finish('morning', BINS);
  });
  expect(renderSession().current.recall('morning')).toEqual(before.current.recall('morning'));
});

it('starts afresh when what was saved makes no sense', () => {
  localStorage.setItem('menu', '{"ids":7}');
  expect(renderSession().current.recall('morning').ids).toEqual([]);
});
