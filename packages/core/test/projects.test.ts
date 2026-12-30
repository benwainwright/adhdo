import { expect, it } from 'bun:test';
import { findSteps, isMissingStep, newProject, task } from '#src/index.ts';

const id = '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e';
const STEP = task.parse({
  id: '6c1f4d2f-9b66-4d1f-8e40-2a3b4c5d6e7f',
  title: 'Measure the shelves',
  projectId: id,
  status: 'available',
  deferredUntil: null,
  originalText: null,
  createdAt: '2027-01-01T12:00:00.000Z',
  consideredAt: '2027-01-01T12:00:00.000Z',
  finishedAt: null,
});
const LOOSE = { ...STEP, projectId: null };

it('needs nothing but a title', () => {
  expect(newProject.parse({ id, title: 'Build shelves' })).toEqual({
    id,
    title: 'Build shelves',
    outcome: '',
    importance: 'normal',
  });
});

it('finds the steps that belong to a project', () => {
  expect(findSteps({ id }, [LOOSE, STEP])).toEqual([STEP]);
});

it.each([
  { status: 'active' as const, steps: [], expected: true },
  { status: 'active' as const, steps: [LOOSE], expected: true },
  { status: 'active' as const, steps: [{ ...STEP, status: 'completed' as const }], expected: true },
  { status: 'active' as const, steps: [{ ...STEP, status: 'archived' as const }], expected: true },
  { status: 'active' as const, steps: [STEP], expected: false },
  { status: 'active' as const, steps: [{ ...STEP, status: 'waiting' as const }], expected: false },
  { status: 'paused' as const, steps: [], expected: false },
])('asks for a next step only when an active project has none', ({ status, steps, expected }) => {
  expect(isMissingStep({ id, status }, steps)).toBe(expected);
});
