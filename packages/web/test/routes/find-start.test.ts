import { expect, it, vi } from 'bun:test';
import { findStart, listLoaded, saveIfFound } from '#src/routes/find-start.ts';
import { PASSPORT, TAX } from '#stories/sample-data.ts';

const READY = { kind: 'ready', data: [PASSPORT, TAX] } as const;

it('starts from what is saved, with any title typed since', () => {
  expect(findStart(READY, { id: TAX.id, typedTitle: '' })).toEqual({
    found: TAX,
    start: { kind: 'ready', data: TAX },
  });
  expect(findStart(READY, { id: TAX.id, typedTitle: 'File it' })).toEqual({
    found: TAX,
    start: { kind: 'ready', data: { ...TAX, title: 'File it' } },
  });
});

it('lists nothing until it is loaded', () => {
  expect(listLoaded(READY)).toEqual([PASSPORT, TAX]);
  expect(listLoaded({ kind: 'loading' })).toEqual([]);
});

it('saves only what is still there', async () => {
  const save = vi.fn(() => Promise.resolve('saved' as const));
  expect(await saveIfFound(undefined, save)).toBe('failed');
  expect(save).not.toHaveBeenCalled();
  expect(await saveIfFound(TAX, save)).toBe('saved');
  expect(save).toHaveBeenCalledWith(TAX);
});

it('finds nothing when it has gone, or isn’t loaded', () => {
  expect(findStart(READY, { id: undefined, typedTitle: '' })).toEqual({
    found: undefined,
    start: { kind: 'ready', data: undefined },
  });
  expect(findStart({ kind: 'loading' }, { id: TAX.id, typedTitle: '' })).toEqual({
    found: undefined,
    start: { kind: 'loading' },
  });
});
