import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { ProjectPage } from '#src/pages/ProjectPage.tsx';

it('saves everything about a project', async () => {
  const save = vi.fn(() => Promise.resolve());
  const page = {
    heading: 'New project',
    saveLabel: 'Save project',
    close: vi.fn(),
    retry: vi.fn(),
  };
  render(<ProjectPage {...page} state={{ kind: 'ready', data: {} }} save={save} />);
  const values = {
    Title: 'Plan a trip',
    'What it will look like when it’s done (optional)': 'Tickets booked',
    'How much it matters': 'high',
  };
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  await userEvent.click(screen.getByRole('button', { name: 'Save project' }));
  const details = { title: 'Plan a trip', outcome: 'Tickets booked', importance: 'high' };
  expect(save).toHaveBeenCalledWith(details);
});
