import { describe, expect, it } from 'bun:test';
import {
  chooseMenu,
  listCandidates,
  preparePlan,
  type Capacity,
  type Obstacle,
  type Task,
  type Workload,
} from '#src/index.ts';
import { CLOCK, makeTask } from '#test/support/make-work.ts';

const makeWorkload = (...tasks: Task[]): Workload => ({
  tasks,
  projects: [],
  responsibilities: [],
});

const offer = (task: Partial<Task>, capacity: Partial<Capacity>) => {
  const candidates = listCandidates(makeWorkload(makeTask('task', task)), CLOCK);
  const options = { energy: 'low' as const, minutes: null, shown: [], rejected: [], ...capacity };
  return chooseMenu({ ...options, candidates }).menu;
};

describe('what was in the way of a task', () => {
  it.each<{ obstacle: Obstacle; low: number; medium: number }>([
    { obstacle: 'too-big', low: 1, medium: 1 },
    { obstacle: 'unclear', low: 1, medium: 1 },
    { obstacle: 'tiring', low: 0, medium: 1 },
    { obstacle: 'dreaded', low: 0, medium: 1 },
    { obstacle: 'no-time', low: 0, medium: 1 },
  ])('changes when $obstacle comes up', ({ obstacle, low, medium }) => {
    expect(offer({ obstacle }, { energy: 'low' })).toHaveLength(low);
    expect(offer({ obstacle }, { energy: 'medium' })).toHaveLength(medium);
  });

  it('asks for a first step instead of the whole of something too big', () => {
    const big = { obstacle: 'too-big' as const, effort: 'high' as const, estimateMinutes: 240 };
    expect(offer(big, { energy: 'low', minutes: 15 })).toMatchObject([
      { reason: 'needs-start', effort: 'low', estimateMinutes: 10 },
    ]);
  });

  it('keeps what takes too long for when there is a good hour', () => {
    const task = { obstacle: 'no-time' as const, estimateMinutes: 20 };
    expect(offer(task, { energy: 'high', minutes: 30 })).toHaveLength(0);
    expect(offer(task, { energy: 'high', minutes: 60, freeMinutes: 45 })).toHaveLength(0);
    expect(offer(task, { energy: 'high', minutes: 60 })).toMatchObject([
      { reason: 'no-time', estimateMinutes: 20 },
    ]);
  });

  it('asks for more energy than was first thought for something tiring', () => {
    const task = { obstacle: 'tiring' as const, effort: 'medium' as const };
    expect(offer(task, { energy: 'medium' })).toHaveLength(0);
    expect(offer(task, { energy: 'high' })).toMatchObject([{ reason: 'tiring', effort: 'high' }]);
    const hard = { ...task, effort: 'high' as const };
    expect(offer(hard, { energy: 'high' })).toHaveLength(1);
  });

  it('never asks for less energy than something dreaded needs', () => {
    const task = { obstacle: 'dreaded' as const, effort: 'high' as const };
    expect(offer(task, { energy: 'medium' })).toHaveLength(0);
    expect(offer(task, { energy: 'high' })).toMatchObject([{ reason: 'dreaded' }]);
  });

  it('offers one dreaded thing at a time, in a menu or a week', () => {
    const dreaded = ['call', 'form', 'email'].map((id) => makeTask(id, { obstacle: 'dreaded' }));
    const workload = makeWorkload(...dreaded, makeTask('letter'));
    const { menu } = chooseMenu({
      candidates: listCandidates(workload, CLOCK),
      energy: 'high',
      minutes: null,
      shown: [],
      rejected: [],
    });
    expect(menu.map(({ id }) => id)).toEqual(['call', 'letter']);
    expect(preparePlan({ workload, mode: 'steady' }, CLOCK)).toHaveLength(2);
  });

  it('gives a stronger reason first', () => {
    const task = { obstacle: 'dreaded' as const, importance: 'high' as const };
    expect(offer(task, { energy: 'high' })).toMatchObject([{ reason: 'matters' }]);
  });
});
