import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { Workload } from '@starter/core';
import { expect, it, vi } from 'bun:test';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import { CLOCK, LOFT, NOVEL } from '#stories/sample-data.ts';

const succeed = () => Promise.resolve('saved' as const);
const NOTHING = { tasks: [], projects: [], responsibilities: [] };

const renderLook = (data: Partial<Workload>) => {
  const tasks = {
    update: vi.fn(succeed),
    save: vi.fn(succeed),
    split: vi.fn(succeed),
    add: vi.fn(succeed),
  };
  const projects = { update: vi.fn(succeed) };
  const options = { clock: CLOCK, most: 1, actions: { tasks, projects } };
  const view = render(<SecondLook {...options} data={{ ...NOTHING, ...data }} />);
  const showNext = (next: Partial<Workload>) => {
    view.rerender(<SecondLook {...options} data={{ ...NOTHING, ...next }} />);
  };
  return { tasks, projects, showNext };
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

it('lets a task be kept, made smaller, put off or let go', async () => {
  const { tasks } = renderLook({ tasks: [LOFT] });
  await press('Still matters: Clear the loft');
  expect(tasks.update).toHaveBeenLastCalledWith(LOFT, { kind: 'keep' });
  await press('Break it down: Clear the loft');
  const steps = screen.getByLabelText('Small steps, one on each line');
  fireEvent.change(steps, { target: { value: 'Fill one bag' } });
  await press('Save steps');
  expect(tasks.split).toHaveBeenCalledWith(LOFT, ['Fill one bag']);
  await press('Not now: Clear the loft');
  await press('Tomorrow');
  expect(tasks.update).toHaveBeenLastCalledWith(LOFT, { kind: 'defer', until: '2027-01-05' });
  await press('Let it go: Clear the loft');
  expect(tasks.update).toHaveBeenLastCalledWith(LOFT, { kind: 'archive' });
});

it('lets a project be kept, moved on, paused or let go', async () => {
  const { projects, tasks } = renderLook({ projects: [NOVEL] });
  for (const [label, kind] of [
    ['Still matters', 'keep'],
    ['Pause', 'pause'],
    ['Let it go', 'archive'],
  ]) {
    await press(`${String(label)}: Write a novel`);
    expect(projects.update).toHaveBeenLastCalledWith(NOVEL, { kind });
  }
  await press('Add a step: Write a novel');
  fireEvent.change(screen.getByLabelText('Title'), { target: { value: 'Name the hero' } });
  await press('Save step');
  const step = { title: 'Name the hero', projectId: NOVEL.id };
  expect(tasks.add).toHaveBeenCalledWith(expect.objectContaining(step));
});

it('only asks about another when invited', async () => {
  const { showNext } = renderLook({ tasks: [LOFT], projects: [] });
  showNext({ projects: [NOVEL] });
  expect(screen.queryByRole('heading', { name: 'Write a novel' })).toBeNull();
  await press('Look at another');
  expect(screen.getByRole('heading', { name: 'Write a novel' })).toBeVisible();
});
