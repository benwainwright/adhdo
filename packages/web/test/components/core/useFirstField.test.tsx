import { render, screen } from '@testing-library/react';
import { expect, it } from 'bun:test';
import { useFirstField } from '#src/components/core/FormFrame/useFirstField.ts';

function Form({ isOpened }: { readonly isOpened: boolean }) {
  const form = useFirstField(isOpened);
  return (
    <form ref={form}>
      <input aria-label="Title" />
      <input aria-label="Notes" />
    </form>
  );
}

it('goes to the first field of a form that has just been opened', () => {
  render(<Form isOpened />);
  expect(screen.getByLabelText('Title')).toHaveFocus();
});

it('leaves focus alone for a form that is always there', () => {
  render(<Form isOpened={false} />);
  expect(document.body).toHaveFocus();
});
