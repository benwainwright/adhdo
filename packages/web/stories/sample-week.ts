import type { WeeklyPlan } from '@starter/core';
import { CLEANING, GARDEN, MEASURE, PASSPORT, PLANTS, SHELVES } from './sample-data.ts';

export const LETTER = {
  ...PASSPORT,
  id: '16b9d7c9-35aa-47b9-88ea-c4d5e6f70819',
  title: 'Post the letter',
  status: 'completed' as const,
  finishedAt: '2027-01-04T10:00:00.000Z',
};

export const PLAN: WeeklyPlan = {
  week: '2027-01-04',
  mode: 'steady',
  objectives: [
    { kind: 'task', id: PASSPORT.id },
    { kind: 'task', id: LETTER.id },
    { kind: 'project', id: SHELVES.id },
  ],
  reflection: '',
};

export const WEEK = {
  tasks: [PASSPORT, MEASURE, GARDEN],
  finished: [LETTER],
  projects: [SHELVES],
  responsibilities: [CLEANING, PLANTS],
  plan: null,
};
