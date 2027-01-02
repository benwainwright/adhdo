import { describe, expect, it } from 'bun:test';
import {
  describeTaskScore,
  findDeadlineRisks,
  findHeldDeadline,
  findNextStep,
  isCircular,
  listBlockers,
  listCandidates,
  listPlannedItems,
  listStuckOrAside,
  type Task,
} from '#src/index.ts';
import { CLOCK, makePlan, makeTask } from '#test/support/make-work.ts';

const PAINT = makeTask('paint');
const HANG = makeTask('hang', { dependsOn: ['paint'] });
const DONE = { ...PAINT, status: 'completed' as const };
const SOON = '2027-01-06';

const findIds = (tasks: readonly { readonly id: string }[]) => tasks.map(({ id }) => id);

const makeWorkload = (tasks: readonly Task[]) => ({ tasks, projects: [], responsibilities: [] });

const suggest = (tasks: readonly Task[]) => findIds(listCandidates(makeWorkload(tasks), CLOCK));

describe('what a task comes after', () => {
  it('is blocked only by what is still to do', () => {
    expect(listBlockers(HANG, [PAINT, HANG])).toEqual([PAINT]);
    expect(listBlockers(HANG, [{ ...PAINT, status: 'waiting' }, HANG])).toHaveLength(1);
    expect(listBlockers(HANG, [DONE, HANG])).toEqual([]);
    expect(listBlockers(HANG, [HANG])).toEqual([]);
  });

  it('passes on to the steps of a blocked task', () => {
    const step = makeTask('find nails', { parentId: 'hang' });
    expect(listBlockers(step, [PAINT, HANG, step])).toEqual([PAINT]);
  });
});

describe('going round in circles', () => {
  const chain = [PAINT, HANG, makeTask('admire', { dependsOn: ['hang'] })];

  it.each([
    { name: 'itself', id: 'paint', dependsOn: ['paint'] },
    { name: 'what comes after it', id: 'paint', dependsOn: ['hang'] },
    { name: 'the end of a chain', id: 'paint', dependsOn: ['admire'] },
  ])('refuses a task that waits for $name', ({ id, dependsOn }) => {
    expect(isCircular({ id, dependsOn }, chain)).toBe(true);
  });

  it('allows a longer chain, and something new', () => {
    expect(isCircular({ id: 'admire', dependsOn: ['hang', 'paint'] }, chain)).toBe(false);
    expect(isCircular({ id: 'new', dependsOn: ['admire', 'gone'] }, chain)).toBe(false);
  });

  it('counts a task and its steps as waiting for each other', () => {
    const first = makeTask('first', { parentId: 'hang' });
    const second = makeTask('second', { parentId: 'hang' });
    const other = makeTask('other', { dependsOn: ['hang'] });
    const tasks = [HANG, first, second, other, makeTask('stray', { parentId: 'gone' })];
    expect(isCircular({ id: 'first', dependsOn: ['hang'] }, tasks)).toBe(true);
    expect(isCircular({ id: 'hang', dependsOn: ['first'] }, tasks)).toBe(true);
    expect(isCircular({ id: 'first', dependsOn: ['other'] }, tasks)).toBe(true);
    expect(isCircular({ id: 'second', dependsOn: ['first'] }, tasks)).toBe(false);
  });
});

describe('a task that comes after another', () => {
  it('isn’t suggested until the other is done', () => {
    expect(suggest([PAINT, HANG])).toEqual(['paint']);
    expect(suggest([DONE, HANG])).toEqual(['hang']);
    const circumstances = { workload: makeWorkload([PAINT, HANG]), clock: CLOCK };
    expect(describeTaskScore(HANG, circumstances).hold).toBe('blocked');
  });

  it('isn’t shown in the week until the other is done', () => {
    const plan = makePlan({
      objectives: [
        { kind: 'task', id: 'paint' },
        { kind: 'task', id: 'hang' },
      ],
    });
    const before = listPlannedItems(plan, makeWorkload([PAINT, HANG]));
    const after = listPlannedItems(plan, makeWorkload([DONE, HANG]));
    expect(findIds(before)).toEqual(['paint']);
    expect(findIds(after)).toEqual(['paint', 'hang']);
  });

  it('isn’t asked about while it can’t be started', () => {
    const old = { status: 'waiting', consideredAt: '2026-10-01T12:00:00.000Z' } as const;
    const tasks = [PAINT, { ...HANG, ...old }];
    const unblocked = makeWorkload(tasks.slice(1));
    expect(listStuckOrAside(makeWorkload(tasks), CLOCK)).toEqual([]);
    expect(findIds(listStuckOrAside(unblocked, CLOCK))).toEqual(['hang']);
  });

  it('leaves the first step that can be started as the next one', () => {
    const later = makeTask('later', { parentId: 'shelf', dependsOn: ['paint'] });
    const sooner = makeTask('sooner', { parentId: 'shelf' });
    expect(findNextStep({ id: 'shelf' }, [later, sooner, PAINT])).toBe(sooner);
    expect(findNextStep({ id: 'shelf' }, [later, PAINT])).toBe(later);
  });
});

describe('a real deadline on a blocked task', () => {
  const due = { ...HANG, dueDate: SOON };
  const buy = makeTask('buy');
  const waiting = { ...PAINT, dependsOn: ['buy'] };

  it('shows what has to be done first instead', () => {
    expect(findIds(findDeadlineRisks({ tasks: [PAINT, due] }, CLOCK))).toEqual(['paint']);
    expect(findIds(findDeadlineRisks({ tasks: [buy, waiting, due] }, CLOCK))).toEqual(['buy']);
    expect(findIds(findDeadlineRisks({ tasks: [DONE, due] }, CLOCK))).toEqual(['hang']);
  });

  it('mentions each thing once, however many deadlines need it', () => {
    const paint = { ...PAINT, dueDate: '2027-01-07' };
    const other = makeTask('other', { dependsOn: ['paint'], dueDate: '2027-01-05' });
    const risks = findDeadlineRisks({ tasks: [paint, due, other] }, CLOCK);
    expect(findIds(risks)).toEqual(['paint']);
    expect(findHeldDeadline(paint, [paint, due, other])).toBe(other);
  });

  it('has nothing to say about a task that no deadline needs', () => {
    expect(findHeldDeadline(PAINT, [PAINT, HANG])).toBeUndefined();
    expect(findHeldDeadline(due, [due])).toBeUndefined();
  });

  it('counts as a step towards the deadline', () => {
    const [first] = listCandidates(makeWorkload([PAINT, { ...due, dueDate: '2027-01-20' }]), CLOCK);
    expect(first).toMatchObject({ id: 'paint', reason: 'deadline-step' });
  });

  it('copes with tasks that already wait for each other', () => {
    const loop = [{ ...PAINT, dependsOn: ['hang'] }, due];
    expect(findDeadlineRisks({ tasks: loop }, CLOCK)).toEqual([due]);
  });
});
