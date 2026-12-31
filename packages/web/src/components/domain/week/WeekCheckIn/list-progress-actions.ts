import {
  findExtra,
  findLocalDate,
  shortenPlan,
  type Clock,
  type WeekCheck,
  type WeeklyPlan,
  type WeekRecord,
} from '@starter/core';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import type { PlanActions } from '#src/data/week/plan-actions.ts';

export interface WeekCheckInOptions {
  readonly record: WeekRecord;
  readonly clock: Clock;
  readonly update: PlanActions['update'];
}

export interface AnsweringOptions extends WeekCheckInOptions {
  readonly check: WeekCheck;
}

export function listProgressActions(options: AnsweringOptions): Action[] {
  const { check, record, clock, update } = options;
  const previous = check.plan;
  const answered = { ...previous, checkedOn: findLocalDate(clock.now, clock.timeZone) };
  const smaller = shortenPlan(answered, record);
  const extra = findExtra(record, clock);
  const makeAnswer = (plan: WeeklyPlan, done: string) => () =>
    void update(plan, { previous, done });
  const fine = { label: 'Going fine', onPress: makeAnswer(answered, 'Good. Carry on as you are.') };
  const shrink = smaller && {
    label: 'Make it smaller',
    onPress: makeAnswer(smaller, 'Smaller now. What came out can wait for another week.'),
  };
  const grow = extra && {
    label: 'I’ve room for more',
    onPress: makeAnswer(
      {
        ...answered,
        objectives: [...answered.objectives, { kind: extra.source.kind, id: extra.id }],
      },
      `“${extra.title}” is in your week now.`,
    ),
  };
  return [fine, shrink, grow].filter((action) => action !== undefined);
}
