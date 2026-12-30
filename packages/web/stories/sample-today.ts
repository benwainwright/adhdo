import { fn } from 'storybook/test';
import type { TodayProperties } from '#src/components/features/home/Today/Today.tsx';
import { CLEANING, CLOCK, GARDEN, MEASURE, PASSPORT, SHELVES, TAX } from './sample-data.ts';

const save = () => Promise.resolve('saved' as const);

export const WORK = {
  tasks: [PASSPORT, MEASURE, { ...TAX, dueDate: '2027-01-06' }, GARDEN],
  projects: [SHELVES],
  responsibilities: [CLEANING],
  checkIn: null,
};

export const MEDIUM = { energy: 'medium', minutes: null, on: '2027-01-04' } as const;

export const TODAY = {
  state: { kind: 'ready', data: { ...WORK, checkIn: MEDIUM } },
  notice: { text: '' },
  clock: CLOCK,
  session: { shown: [], rejected: [], remember: fn(), reject: fn() },
  actions: {
    tasks: { update: fn(save), save: fn(save), split: fn(save), add: fn(save) },
    responsibilities: { update: fn(save), complete: fn(save) },
    answer: fn(save),
  },
  retry: fn(),
} satisfies TodayProperties;
