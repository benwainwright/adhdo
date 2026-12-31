import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'bun:test';
import { ProjectList } from '#src/components/features/projects/ProjectList/ProjectList.tsx';
import { CLOCK, MEASURE, SHELVES, SPANISH } from '#stories/sample-data.ts';

const succeed = () => Promise.resolve('saved' as const);

const renderList = (project = SHELVES) => {
  const steps = {
    add: vi.fn(succeed),
    update: vi.fn(succeed),
    save: vi.fn(succeed),
    split: vi.fn(succeed),
    start: vi.fn(succeed),
  };
  const actions = { update: vi.fn(succeed), save: vi.fn(succeed), steps };
  const add = vi.fn(succeed);
  const state = { kind: 'ready', data: { projects: [project], tasks: [MEASURE] } } as const;
  const shared = { clock: CLOCK, notice: { text: '' }, mostActive: 3, retry: vi.fn() };
  render(<ProjectList {...shared} {...{ state, actions, add }} />);
  return { actions, add };
};

const press = async (name: string) => {
  await userEvent.click(screen.getByRole('button', { name }));
};

const fill = (label: string, value: string) => {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
};

it('adds a project', async () => {
  const { add } = renderList();
  await press('New project');
  fill('Title', 'Plan a trip');
  fill('What it will look like when it’s done (optional)', 'Tickets booked');
  fill('How much it matters', 'high');
  await press('Save project');
  const details = { title: 'Plan a trip', outcome: 'Tickets booked', importance: 'high' };
  expect(add).toHaveBeenCalledWith(details);
});

it('adds a step to the project it is under, and finishes one', async () => {
  const { actions } = renderList();
  await press('Done: Measure the alcove');
  expect(actions.steps.update).toHaveBeenCalledWith(MEASURE, { kind: 'complete' });
  await press('Add a step: Build shelves');
  fill('Title', 'Buy brackets');
  await press('Save step');
  expect(actions.steps.add).toHaveBeenCalledWith(
    expect.objectContaining({ title: 'Buy brackets', projectId: SHELVES.id }),
  );
});

it('deletes a step', async () => {
  const { actions } = renderList();
  await press('More: Measure the alcove');
  await press('Delete: Measure the alcove');
  expect(actions.steps.update).toHaveBeenCalledWith(MEASURE, { kind: 'archive' });
  expect(actions.update).not.toHaveBeenCalled();
});

it('edits a step', async () => {
  const { actions } = renderList();
  await press('More: Measure the alcove');
  await press('Edit: Measure the alcove');
  fill('Title', 'Measure both alcoves');
  await press('Save step');
  expect(actions.steps.save).toHaveBeenCalledWith(
    MEASURE,
    expect.objectContaining({ title: 'Measure both alcoves', projectId: SHELVES.id }),
  );
});

it.each([
  { project: SHELVES, labels: ['More', 'Pause'], kind: 'pause' },
  { project: SPANISH, labels: ['Resume'], kind: 'resume' },
  { project: SHELVES, labels: ['More', 'Mark as finished'], kind: 'complete' },
  { project: SHELVES, labels: ['More', 'Delete'], kind: 'archive' },
  { project: SPANISH, labels: ['More', 'Delete'], kind: 'archive' },
  {
    project: { ...SHELVES, status: 'completed' as const },
    labels: ['Bring back'],
    kind: 'resume',
  },
  {
    project: { ...SHELVES, status: 'archived' as const },
    labels: ['Bring back'],
    kind: 'resume',
  },
])('offers $labels for a project that is $project.status', async ({ project, labels, kind }) => {
  const { actions } = renderList(project);
  for (const label of labels) {
    await press(`${label}: ${project.title}`);
  }
  expect(actions.update).toHaveBeenCalledWith(project, { kind });
});

it('edits a project', async () => {
  const { actions } = renderList();
  await press('More: Build shelves');
  await press('Edit: Build shelves');
  fill('Title', 'Build more shelves');
  await press('Save');
  expect(actions.save).toHaveBeenCalledWith(
    SHELVES,
    expect.objectContaining({ title: 'Build more shelves' }),
  );
});
