import { fn } from 'storybook/test';
import { NOTHING_REMEMBERED } from '#src/data/home/menu-memory.ts';
import { CLEANING, CLOCK, GARDEN, MEASURE, PASSPORT, SHELVES, TAX } from './sample-data.ts';

const save = () => Promise.resolve('saved' as const);

export const WORK = {
  tasks: [PASSPORT, MEASURE, { ...TAX, dueDate: '2027-01-06' }, GARDEN],
  projects: [SHELVES],
  responsibilities: [CLEANING],
  finished: [],
  checkIn: null,
};

export const MEDIUM = {
  id: 'medium-check-in',
  energy: 'medium',
  minutes: null,
  on: '2027-01-04',
} as const;

export const TODAY = {
  state: { kind: 'ready' as const, data: { ...WORK, checkIn: MEDIUM } },
  notice: { text: '' },
  clock: CLOCK,
  session: {
    recall: () => NOTHING_REMEMBERED,
    rejected: [],
    remember: fn(),
    finish: fn(),
    addMore: fn(),
    reject: fn(),
  },
  reminded: { id: null, close: fn() },
  welcome: { isWelcoming: false, close: fn() },
  availability: { kind: 'unasked' as const },
  commitments: [],
  inboxCount: 0,
  actions: {
    tasks: {
      update: fn(save),
      save: fn(save),
      split: fn(save),
      start: fn(save),
      add: fn(save),
    },
    projects: { update: fn(save) },
    plans: { save: fn(save), update: fn(save) },
    responsibilities: { update: fn(save), complete: fn(save) },
    answer: fn(save),
  },
  retry: fn(),
};
