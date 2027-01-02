import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'bun:test';
import { useActionDropdown } from '#src/components/core/ActionMenu/useActionDropdown.ts';

function Example({ hasItems = true }: { readonly hasItems?: boolean }) {
  const { isOpen, setIsOpen, panel, onKeyDown } = useActionDropdown();
  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIsOpen(!isOpen);
        }}
      >
        {isOpen ? 'Close' : 'Open'}
      </button>
      <div ref={panel} role="menu" tabIndex={-1} onKeyDown={onKeyDown}>
        {hasItems && (
          <button type="button" role="menuitem">
            Edit
          </button>
        )}
      </div>
    </>
  );
}

const open = async () => {
  await userEvent.click(screen.getByRole('button', { name: 'Open' }));
};

it('moves to the first choice when opened, and back when left with Tab', async () => {
  render(<Example />);
  await open();
  expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
  await userEvent.keyboard('{ArrowDown}');
  expect(screen.getByRole('button', { name: 'Close' })).toBeVisible();
  await userEvent.keyboard('{Tab}');
  expect(screen.getByRole('button', { name: 'Open' })).toHaveFocus();
});

it('keeps the Enter that makes a choice from reaching what it opens', async () => {
  render(<Example />);
  await open();
  const edit = screen.getByRole('menuitem', { name: 'Edit' });
  const isLetThrough = fireEvent.keyDown(edit, { key: 'Enter' });
  expect(isLetThrough).toBe(false);
  expect(screen.getByRole('button', { name: 'Close' })).toBeVisible();
});

it('waits for the first choice to appear', async () => {
  const { rerender } = render(<Example hasItems={false} />);
  await open();
  expect(screen.getByRole('button', { name: 'Close' })).toHaveFocus();
  rerender(<Example />);
  await waitFor(() => {
    expect(screen.getByRole('menuitem', { name: 'Edit' })).toHaveFocus();
  });
});
