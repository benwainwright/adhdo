import { createEvent, fireEvent, render, screen } from '@testing-library/react';
import { expect, it, vi } from 'bun:test';
import { ActionMenu } from '#src/components/core/ActionMenu/ActionMenu.tsx';
import { chooseFromMenu, openMenu } from '#test/support/choose-from-menu.ts';

const renderNested = () => {
  const pauseProject = vi.fn();
  const pauseStep = vi.fn();
  render(
    <ActionMenu subject="Build shelves" actions={[{ label: 'Pause', onPress: pauseProject }]}>
      {(more) => (
        <>
          <p>Books off the floor</p>
          <input aria-label="Title" />
          {more}
          <ActionMenu subject="Buy brackets" actions={[{ label: 'Wait', onPress: pauseStep }]}>
            {(moreForStep) => (
              <>
                <p>From the hardware shop</p>
                {moreForStep}
              </>
            )}
          </ActionMenu>
        </>
      )}
    </ActionMenu>,
  );
  return { pauseProject, pauseStep };
};

it('has no button when there is nothing to choose', () => {
  render(
    <ActionMenu subject="Build shelves" actions={[]}>
      {(more) => <p>Finished {more}</p>}
    </ActionMenu>,
  );
  expect(screen.getByText('Finished')).toBeVisible();
  expect(screen.queryByRole('button')).toBeNull();
});

it('opens from the button', async () => {
  const { pauseProject } = renderNested();
  await chooseFromMenu('Build shelves', 'Pause');
  expect(pauseProject).toHaveBeenCalled();
});

it('opens with a right click anywhere inside', async () => {
  const { pauseProject } = renderNested();
  fireEvent.contextMenu(screen.getByText('Books off the floor'));
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Pause' }));
  expect(pauseProject).toHaveBeenCalled();
});

it('opens inside the main part of the page', async () => {
  render(
    <main>
      <ActionMenu subject="Build shelves" actions={[{ label: 'Pause', onPress: vi.fn() }]}>
        {(more) => <p>{more}</p>}
      </ActionMenu>
    </main>,
  );
  await openMenu('Build shelves');
  expect(screen.getByRole('main')).toContainElement(screen.getByRole('menu'));
});

it('opens only the innermost menu', async () => {
  const { pauseStep } = renderNested();
  fireEvent.contextMenu(screen.getByText('From the hardware shop'));
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Wait' }));
  expect(pauseStep).toHaveBeenCalled();
  expect(screen.queryByRole('menuitem', { name: 'Pause' })).toBeNull();
});

it('leaves the browser’s own menu on a field, for pasting and spelling', () => {
  renderNested();
  const field = screen.getByLabelText('Title');
  const rightClick = createEvent.contextMenu(field);
  fireEvent(field, rightClick);
  expect(rightClick.defaultPrevented).toBe(false);
  expect(screen.queryByRole('menuitem')).toBeNull();
});
