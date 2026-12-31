import { renderHook } from '@testing-library/react';
import { LONGEST_CAPTURE } from '@starter/core';
import { expect, it } from 'bun:test';
import type { ReactNode } from 'react';
import { MemoryRouter, useLocation } from 'react-router';
import { useSharedCapture } from '#src/data/inbox/useSharedCapture.ts';

const renderShared = (address: string) => {
  const starts: ReturnType<typeof useSharedCapture>[] = [];
  const useBoth = () => {
    starts.push(useSharedCapture());
    return useLocation().search;
  };
  const wrapper = ({ children }: { readonly children: ReactNode }) => (
    <MemoryRouter initialEntries={[address]}>{children}</MemoryRouter>
  );
  const search = renderHook(useBoth, { wrapper }).result.current;
  return { start: starts[0], search };
};

const PAGE = 'https://example.com/soup';

it.each([
  { shared: { title: 'Soup', url: PAGE }, text: `Soup ${PAGE}` },
  { shared: { title: 'Soup', text: `Soup ${PAGE}`, url: PAGE }, text: `Soup ${PAGE}` },
  { shared: { title: 'Soup', text: 'Soup' }, text: 'Soup' },
  { shared: { text: ' ' }, text: '' },
])('writes “$text” from what was shared, once', ({ shared, text }) => {
  const { start, search } = renderShared(`/?${new URLSearchParams(shared).toString()}`);
  expect(start?.text).toBe(text);
  expect(start?.isAsked).toBe(text !== '');
  expect(search === '').toBe(text !== '');
});

it('shortens something too long to save', () => {
  const { start } = renderShared(`/?text=${'a'.repeat(LONGEST_CAPTURE + 1)}`);
  expect(start?.text).toHaveLength(LONGEST_CAPTURE);
});

it('opens ready to type when asked', () => {
  expect(renderShared('/?capture')).toEqual({ start: { text: '', isAsked: true }, search: '' });
  expect(renderShared('/').start?.isAsked).toBe(false);
});
