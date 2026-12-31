import { act, renderHook } from '@testing-library/react';
import { expect, it } from 'bun:test';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { useReminded } from '#src/data/home/useReminded.ts';

const renderReminded = (address: string) => {
  const wrapper = ({ children }: { readonly children: ReactNode }) => (
    <MemoryRouter initialEntries={[address]}>{children}</MemoryRouter>
  );
  return renderHook(useReminded, { wrapper }).result;
};

it('knows what a reminder suggested until it is closed', () => {
  const reminded = renderReminded('/?suggest=dentist');
  expect(reminded.current.id).toBe('dentist');
  act(() => {
    reminded.current.close();
  });
  expect(reminded.current.id).toBeNull();
});

it('has nothing to suggest otherwise', () => {
  expect(renderReminded('/').current.id).toBeNull();
});
