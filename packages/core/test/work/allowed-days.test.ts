import { describe, expect, it } from 'bun:test';
import {
  findDayOpened,
  isOpenBetween,
  listCandidates,
  listPlanCandidates,
  listStuck,
  taskDetails,
  WEEKDAYS,
  type Task,
  type Weekday,
} from '#src/index.ts';
import { makeTask } from '#test/support/make-work.ts';

const WORKING_DAYS: Weekday[] = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
const FRIDAY = '2027-01-08';
const SATURDAY = '2027-01-09';
const SUNDAY = '2027-01-10';
const MONDAY = '2027-01-11';
const WEDNESDAY = '2027-01-13';

const makeClock = (date: string) => ({
  now: new Date(`${date}T12:00:00.000Z`),
  timeZone: 'Europe/London',
});

const makeWorkload = (tasks: readonly Task[]) => ({ tasks, projects: [], responsibilities: [] });

const listIds = (tasks: readonly Task[], date: string) =>
  listCandidates(makeWorkload(tasks), makeClock(date)).map(({ id }) => id);

const listReasons = (tasks: readonly Task[], date: string) =>
  listCandidates(makeWorkload(tasks), makeClock(date)).map(({ reason }) => reason);

const listPlanIds = (tasks: readonly Task[], date: string) =>
  listPlanCandidates(makeWorkload(tasks), makeClock(date)).map(({ id }) => id);

describe('the days a task is allowed on', () => {
  it('allows every day unless told otherwise, and only real days', () => {
    expect(taskDetails.parse({ title: 'Read' }).allowedDays).toEqual([]);
    expect(taskDetails.safeParse({ title: 'Read', allowedDays: ['someday'] }).success).toBe(false);
    for (const day of WEEKDAYS) {
      expect(taskDetails.parse({ title: 'Read', allowedDays: [day] }).allowedDays).toEqual([day]);
    }
  });

  it('only suggests the task on those days', () => {
    const tasks = [makeTask('ring the bank', { allowedDays: WORKING_DAYS })];
    expect(listIds(tasks, FRIDAY)).toEqual(['ring the bank']);
    expect(listIds(tasks, SATURDAY)).toEqual([]);
    expect(listIds(tasks, SUNDAY)).toEqual([]);
    expect(listIds(tasks, MONDAY)).toEqual(['ring the bank']);
  });

  it('holds the steps of a task to the same days', () => {
    const tasks = [
      makeTask('bank', { allowedDays: WORKING_DAYS }),
      makeTask('find the number', { parentId: 'bank' }),
    ];
    expect(listIds(tasks, SATURDAY)).toEqual([]);
    expect(listIds(tasks, MONDAY)).toEqual(['find the number']);
  });

  it('only asks whether a neglected task matters on those days', () => {
    const consideredAt = '2026-11-01T12:00:00.000Z';
    const workload = makeWorkload([makeTask('bank', { allowedDays: WORKING_DAYS, consideredAt })]);
    expect(listStuck(workload, makeClock(SATURDAY))).toEqual([]);
    expect(listStuck(workload, makeClock(MONDAY))).toHaveLength(1);
  });
});

describe('planning a week', () => {
  it('includes whatever can be done on some day left in it', () => {
    const tasks = [
      makeTask('weekdays', { allowedDays: WORKING_DAYS }),
      makeTask('from Wednesday', { hopedFrom: WEDNESDAY }),
      makeTask('the week after', { hopedFrom: '2027-01-18' }),
    ];
    expect(listPlanIds(tasks, SUNDAY)).toEqual(['from Wednesday', 'weekdays']);
    expect(listPlanIds(tasks, SATURDAY)).toEqual([]);
  });

  it('leaves out a task whose first day falls after the week', () => {
    const tasks = [makeTask('errand', { hopedFrom: '2027-01-16', allowedDays: WORKING_DAYS })];
    expect(listPlanIds(tasks, MONDAY)).toEqual([]);
  });
});

describe('the day a task opens', () => {
  it('is the first allowed day from its date', () => {
    expect(findDayOpened({ hopedFrom: null, allowedDays: WORKING_DAYS })).toBeNull();
    expect(findDayOpened({ hopedFrom: SATURDAY, allowedDays: [] })).toBe(SATURDAY);
    expect(findDayOpened({ hopedFrom: SATURDAY, allowedDays: WORKING_DAYS })).toBe(MONDAY);
  });

  it('counts both ends of a stretch of days', () => {
    const task = { hopedFrom: WEDNESDAY, allowedDays: [] };
    expect(isOpenBetween(task, { first: MONDAY, last: '2027-01-12' })).toBe(false);
    expect(isOpenBetween(task, { first: MONDAY, last: WEDNESDAY })).toBe(true);
    expect(isOpenBetween(task, { first: '2027-01-14', last: '2027-01-14' })).toBe(true);
  });
});

describe('a task whose date has just come', () => {
  const tasks = [
    makeTask('matters', { importance: 'high' }),
    makeTask('from Saturday', { hopedFrom: SATURDAY }),
  ];

  it('comes first, then settles back among the rest within a week', () => {
    expect(listIds(tasks, FRIDAY)).toEqual(['matters']);
    expect(listIds(tasks, SATURDAY)).toEqual(['from Saturday', 'matters']);
    expect(listIds(tasks, MONDAY)).toEqual(['from Saturday', 'matters']);
    expect(listIds(tasks, '2027-01-15')).toEqual(['matters', 'from Saturday']);
  });

  it('says so, until it is no longer new', () => {
    expect(listReasons(tasks, SATURDAY)).toEqual(['opened', 'matters']);
    expect(listReasons(tasks, '2027-01-16')).toEqual(['matters', 'age']);
  });

  it('keeps its boost for the first day it is allowed', () => {
    const late = [
      makeTask('matters', { importance: 'high' }),
      makeTask('bank', { hopedFrom: '2027-01-02', allowedDays: ['friday'] }),
    ];
    expect(listIds(late, FRIDAY)).toEqual(['bank', 'matters']);
  });
});
