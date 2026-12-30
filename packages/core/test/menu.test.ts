import { expect, it } from 'bun:test';
import { chooseMenu, listCandidates, type Capacity, type Workload } from '#src/index.ts';
import { CLOCK, makeProject, makeResponsibility, makeTask } from './support/make-work.ts';

const NOTHING: Workload = { tasks: [], projects: [], responsibilities: [] };

interface Choices extends Partial<Capacity> {
  readonly shown?: readonly string[];
  readonly rejected?: readonly string[];
}

function choose(workload: Partial<Workload>, choices: Choices = {}) {
  const candidates = listCandidates({ ...NOTHING, ...workload }, CLOCK);
  const usual = { energy: 'medium', minutes: null, shown: [], rejected: [] } as const;
  const { menu, tooBig } = chooseMenu({ candidates, ...usual, ...choices });
  return { menu: menu.map(({ id }) => id), tooBig: tooBig?.id };
}

const CHORES = ['one', 'two', 'three', 'four'].map((id) => makeTask(id, { importance: 'high' }));

it('offers three things at most, and a mix before more of the same', () => {
  const workload = {
    tasks: [...CHORES, makeTask('step', { projectId: 'shelves' })],
    projects: [makeProject('shelves')],
    responsibilities: [makeResponsibility('bathroom')],
  };
  expect(choose(workload).menu).toEqual(['one', 'step', 'bathroom']);
  expect(choose({ tasks: CHORES }).menu).toEqual(['one', 'two', 'three']);
});

it('offers one step of a project at a time', () => {
  const projects = [makeProject('shelves')];
  const tasks = ['measure', 'saw'].map((id) => makeTask(id, { projectId: 'shelves' }));
  expect(choose({ tasks, projects }).menu).toEqual(['measure']);
});

const SIZES = [
  makeTask('quick', { effort: 'low', estimateMinutes: 10 }),
  makeTask('long', { effort: 'low', estimateMinutes: 45 }),
  makeTask('hard', { effort: 'high', estimateMinutes: 20 }),
];

it.each([
  { choices: { energy: 'high' }, menu: ['quick', 'long', 'hard'], tooBig: undefined },
  { choices: { energy: 'medium' }, menu: ['quick', 'long'], tooBig: 'hard' },
  { choices: { energy: 'low' }, menu: ['quick'], tooBig: 'long' },
  { choices: { energy: 'low', minutes: 60 }, menu: ['quick', 'long'], tooBig: 'hard' },
  { choices: { energy: 'high', minutes: 5 }, menu: [], tooBig: 'quick' },
  { choices: { energy: 'medium', freeMinutes: 30 }, menu: ['quick'], tooBig: 'long' },
  { choices: { energy: 'low', freeMinutes: 90 }, menu: ['quick'], tooBig: 'long' },
  { choices: { energy: 'rest' }, menu: [], tooBig: 'quick' },
] as const)('fits the menu to $choices', ({ choices, menu, tooBig }) => {
  expect(choose({ tasks: SIZES }, choices)).toEqual({ menu: [...menu], tooBig });
});

it('keeps what is on screen in place, and never brings back what was turned down', () => {
  const tasks = CHORES;
  const shown = ['three', 'gone', 'one'];
  expect(choose({ tasks }, { shown }).menu).toEqual(['three', 'one', 'two']);
  expect(choose({ tasks }, { shown, rejected: ['three'] }).menu).toEqual(['one', 'two', 'four']);
});
