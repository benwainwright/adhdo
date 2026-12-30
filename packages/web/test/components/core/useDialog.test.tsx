import { fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { Dialog } from '#src/components/core/Dialog/Dialog.tsx';

const renderDialog = (isOpen: boolean) => {
  const close = vi.fn();
  const draw = (isShown: boolean) => (
    <Dialog name="A question" isOpen={isShown} close={close}>
      <p>Something to say.</p>
    </Dialog>
  );
  const view = render(draw(isOpen));
  const switchTo = (isShown: boolean) => {
    view.rerender(draw(isShown));
  };
  return { close, switchTo };
};

const findDialog = () => screen.getByLabelText('A question');

it('opens and closes when it is told to', () => {
  const { switchTo } = renderDialog(false);
  expect(findDialog()).not.toHaveAttribute('open');
  switchTo(true);
  expect(findDialog()).toHaveAttribute('open');
  switchTo(false);
  expect(findDialog()).not.toHaveAttribute('open');
});

it('says when the browser has closed it', () => {
  const { close } = renderDialog(true);
  fireEvent(findDialog(), new Event('close'));
  expect(close).toHaveBeenCalled();
});
