import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { TaskPage } from '#src/pages/TaskPage.tsx';
import { PASSPORT, TAX } from '#stories/sample-data.ts';

const renderPage = (data: typeof PASSPORT | undefined) => {
  const save = vi.fn(() => Promise.resolve());
  const close = vi.fn();
  const state = { kind: 'ready', data } as const;
  const tasks = [PASSPORT, TAX];
  const page = { heading: 'Edit task', saveLabel: 'Save', retry: vi.fn(), tasks };
  render(<TaskPage {...page} {...{ state, save, close }} />);
  return { save, close };
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

it('edits every detail', async () => {
  const { save } = renderPage(PASSPORT);
  const values = {
    Title: 'Renew both passports',
    Notes: 'Photos are in the drawer',
    'Minutes it might take': '45',
    'Energy it needs': 'medium',
    'How much it matters': 'high',
    'Deadline date': '2027-02-01',
    'Deadline time': '17:00',
    'Not before': '2027-01-05',
    Until: '2027-01-09',
    'Suggest it on': 'chosen',
    'Only after': TAX.id,
  };
  for (const [label, value] of Object.entries(values)) {
    fireEvent.change(screen.getByLabelText(label), { target: { value } });
  }
  for (const name of ['Thursday', 'Monday', 'Friday', 'Friday']) {
    await userEvent.click(screen.getByRole('checkbox', { name }));
  }
  await press('Save');
  expect(save).toHaveBeenCalledWith({
    title: 'Renew both passports',
    notes: 'Photos are in the drawer',
    projectId: null,
    estimateMinutes: 45,
    effort: 'medium',
    importance: 'high',
    dueDate: '2027-02-01',
    dueTime: '17:00',
    hopedFrom: '2027-01-05',
    hopedUntil: '2027-01-09',
    allowedDays: ['monday', 'thursday'],
    dependsOn: [TAX.id],
  });
});

it('says when the task has gone, with a way back', async () => {
  const { close } = renderPage(undefined);
  expect(screen.getByText('This task isn’t here any more.')).toBeVisible();
  await press('Back');
  expect(close).toHaveBeenCalled();
});
