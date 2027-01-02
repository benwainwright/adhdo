import { expect, it } from 'bun:test';
import { chooseMenu, listCandidates, type Capacity, type Workload } from '#src/index.ts';
import {
  CLOCK,
  makePlan,
  makeProject,
  makeResponsibility,
  makeTask,
} from '#test/support/make-work.ts';

const NOTHING: Workload = { tasks: [], projects: [], responsibilities: [] };

interface Choices extends Partial<Capacity> {
  readonly shown?: readonly string[];
  readonly rejected?: readonly string[];
  readonly most?: number;
  readonly minutesTogether?: number | null;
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
  { choices: { energy: 'high' }, menu: ['hard', 'quick', 'long'], tooBig: undefined },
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

const EVENING = [
  makeTask('bins', { effort: 'low', estimateMinutes: 10, importance: 'high' }),
  makeTask('sofa', { effort: 'low', estimateMinutes: 15 }),
  makeTask('plants', { effort: 'low', estimateMinutes: 2 }),
];

it.each([
  { choices: { minutes: 15 }, menu: ['bins', 'plants'] },
  { choices: { minutes: 27 }, menu: ['bins', 'sofa', 'plants'] },
  { choices: { minutes: 60, freeMinutes: 15 }, menu: ['bins', 'plants'] },
  { choices: { minutes: 15, rejected: ['bins', 'plants'] }, menu: ['sofa'] },
  { choices: { minutes: 15, shown: ['plants', 'bins', 'sofa'] }, menu: ['plants', 'bins'] },
  { choices: { energy: 'low' }, menu: ['bins', 'sofa', 'plants'] },
] as const)('fits everything on the menu into the time together: $choices', ({ choices, menu }) => {
  expect(choose({ tasks: EVENING }, choices).menu).toEqual([...menu]);
});

it('can go past the time together, but not with any one thing', () => {
  const tasks = [...EVENING, makeTask('long', { effort: 'low', estimateMinutes: 45 })];
  const choices = { minutes: 15, minutesTogether: null, most: 4 };
  expect(choose({ tasks }, choices).menu).toEqual(['bins', 'sofa', 'plants']);
});

it('drops what is on screen once there is less room', () => {
  const shown = ['three', 'two', 'one'];
  expect(choose({ tasks: CHORES }, { shown, most: 2 }).menu).toEqual(['three', 'two']);
  expect(choose({ tasks: CHORES }, { shown, most: 0 }).menu).toEqual([]);
});

it('still offers something with no estimate when the time is spoken for', () => {
  const tasks = [...EVENING, makeTask('unsized', { effort: 'low' })];
  expect(choose({ tasks }, { minutes: 12 }).menu).toEqual(['bins', 'plants', 'unsized']);
});

it.each([
  { energy: 'high', menu: ['big step'] },
  { energy: 'medium', menu: ['middling step'] },
  { energy: 'low', menu: ['empty'] },
] as const)('offers the project work that $energy energy is good for', ({ energy, menu }) => {
  const projects = [makeProject('shelves'), makeProject('empty')];
  const tasks = [
    makeTask('small step', { projectId: 'shelves', effort: 'low' }),
    makeTask('middling step', { projectId: 'shelves', effort: 'medium' }),
    makeTask('big step', { projectId: 'shelves', effort: 'high' }),
  ];
  expect(choose({ tasks, projects }, { energy }).menu.slice(0, 1)).toEqual([...menu]);
});

it('still puts what was planned before harder work', () => {
  const tasks = [
    makeTask('hard', { effort: 'high', importance: 'high' }),
    makeTask('planned', { effort: 'low' }),
  ];
  const objectives = [{ kind: 'task' as const, id: 'planned' }];
  const plan = makePlan({ objectives });
  expect(choose({ tasks, plan }, { energy: 'high' }).menu).toEqual(['planned', 'hard']);
});

it('keeps what is on screen in place, and never brings back what was turned down', () => {
  const tasks = CHORES;
  const shown = ['three', 'gone', 'one'];
  expect(choose({ tasks }, { shown }).menu).toEqual(['three', 'one', 'two']);
  expect(choose({ tasks }, { shown, rejected: ['three'] }).menu).toEqual(['one', 'two', 'four']);
});
