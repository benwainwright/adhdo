import { expect, it } from 'bun:test';
import { findSteps, isMissingStep, newProject } from '#src/index.ts';
import { makeTask } from '#test/support/make-work.ts';

const id = '5b0f3c1e-8a55-4c0e-9d3f-1f2a3b4c5d6e';
const STEP = makeTask('measure', { projectId: id });
const LOOSE = makeTask('loose');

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
