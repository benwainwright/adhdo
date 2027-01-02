import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Task } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { DeadlineRisks } from '#src/components/domain/tasks/DeadlineRisks.tsx';
import { CLOCK, PASSPORT, TAX } from '#stories/sample-data.ts';
import { TODAY } from '#stories/sample-today.ts';

const BIG = { ...TAX, dueDate: '2027-01-08', estimateMinutes: null };

const renderRisks = (tasks: readonly Task[]) => {
  const start = vi.fn(() => Promise.resolve('saved' as const));
  const actions = { ...TODAY.actions.tasks, start };
  render(<DeadlineRisks tasks={tasks} clock={CLOCK} actions={actions} />);
  return start;
};

it('asks for a small first step towards a deadline', async () => {
  const start = renderRisks([BIG]);
  await userEvent.click(screen.getByRole('button', { name: 'Add a first step: File tax return' }));
  const step = screen.getByLabelText('What’s a 10-minute first step?');
  fireEvent.change(step, { target: { value: 'Find the letter' } });
  await userEvent.click(screen.getByRole('button', { name: 'Save step' }));
  expect(start).toHaveBeenCalledWith(BIG, 'Find the letter');
});

it('shows what has to be done before the deadline’s own task', () => {
  const held = { ...BIG, dependsOn: [PASSPORT.id] };
  renderRisks([held, PASSPORT]);
  expect(screen.getByRole('heading', { name: PASSPORT.title })).toBeVisible();
  expect(screen.getByText(/Needed for “File tax return”/)).toBeVisible();
  expect(screen.queryByRole('heading', { name: BIG.title })).toBeNull();
});

it('shows the next step once there is one', () => {
  renderRisks([BIG, { ...PASSPORT, title: 'Find the letter', parentId: BIG.id }]);
  expect(screen.getByText(/Next step: Find the letter/)).toBeVisible();
  expect(screen.queryByRole('button', { name: /^Add a first step/ })).toBeNull();
});
