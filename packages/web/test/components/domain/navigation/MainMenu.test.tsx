import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { expect, it } from 'bun:test';
import { MainMenu } from '#src/components/domain/navigation/MainMenu/MainMenu.tsx';

it('opens the other places, and closes once one is chosen', async () => {
  render(
    <MemoryRouter>
      <MainMenu />
    </MemoryRouter>,
  );
  const more = screen.getByRole('button', { name: 'More' });
  expect(more).toHaveAttribute('aria-expanded', 'false');
  await userEvent.click(more);
  expect(more).toHaveAttribute('aria-expanded', 'true');
  await userEvent.click(screen.getByRole('link', { name: 'Projects' }));
  expect(more).toHaveAttribute('aria-expanded', 'false');
  expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('aria-current', 'page');
});
