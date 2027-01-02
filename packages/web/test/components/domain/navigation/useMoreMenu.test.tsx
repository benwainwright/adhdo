import { act, fireEvent, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'bun:test';
import { useMoreMenu } from '#src/components/domain/navigation/MainMenu/useMoreMenu.ts';

const renderMenu = (path = '/') => {
  const wrapper = ({ children }: { readonly children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  );
  const { result } = renderHook(() => useMoreMenu(['/projects']), { wrapper });
  const menu = document.createElement('nav');
  document.body.append(menu);
  result.current.menu.current = menu;
  const open = () => {
    act(() => {
      result.current.toggle();
    });
    expect(result.current.isOpen).toBe(true);
  };
  return { result, menu, open };
};

it('opens and closes', () => {
  const { result, open } = renderMenu();
  expect(result.current.isOpen).toBe(false);
  open();
  act(() => {
    result.current.toggle();
  });
  expect(result.current.isOpen).toBe(false);
  open();
  act(() => {
    result.current.leave();
  });
  expect(result.current.isOpen).toBe(false);
});

it('closes with Escape, but no other key', () => {
  const { result, open } = renderMenu();
  open();
  fireEvent.keyDown(document.body, { key: 'a' });
  expect(result.current.isOpen).toBe(true);
  fireEvent.keyDown(document.body, { key: 'Escape' });
  expect(result.current.isOpen).toBe(false);
});

it('closes when something outside it is pressed', () => {
  const { result, menu, open } = renderMenu();
  open();
  fireEvent.pointerDown(menu);
  expect(result.current.isOpen).toBe(true);
  fireEvent.pointerDown(document.body);
  expect(result.current.isOpen).toBe(false);
});

it('knows when the current page is behind it', () => {
  expect(renderMenu('/projects').result.current.hasCurrent).toBe(true);
  expect(renderMenu('/projects/new').result.current.hasCurrent).toBe(true);
  expect(renderMenu('/tasks').result.current.hasCurrent).toBe(false);
});
