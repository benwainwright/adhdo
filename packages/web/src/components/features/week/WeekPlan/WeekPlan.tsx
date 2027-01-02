import { findLocalDate, MOST_OBJECTIVES } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';
import { formatDay } from '#src/lib/format.ts';
import { EntryRow } from './EntryRow.tsx';
import type { Entry } from './list-entries.ts';
import { describeMode } from './mode-options.ts';
import { PlannedTask } from './PlannedTask.tsx';
import { Planner } from './Planner.tsx';
import { useWeekPlan, type WeekPlanOptions } from './useWeekPlan.ts';

interface WeekPlanProperties extends WeekPlanOptions {
  readonly taskActions: TaskActions;
}

type PlannedEntryProperties = Pick<WeekPlanProperties, 'data' | 'clock' | 'taskActions'> & {
  readonly entry: Entry;
};

function PlannedEntry({ entry, data, clock, taskActions }: PlannedEntryProperties) {
  const task = data.tasks.find(({ id }) => id === entry.id);
  const today = findLocalDate(clock.now, clock.timeZone);
  return task ? (
    <PlannedTask task={task} entry={entry} today={today} actions={taskActions} />
  ) : (
    <EntryRow entry={entry} />
  );
}

export function WeekPlan({ taskActions, ...options }: WeekPlanProperties) {
  const { week, plan, entries, isPlanning, open, leave, save } = useWeekPlan(options);
  const { data, clock, usualMode, freeDays } = options;
  const planner = { data, clock, usualMode, freeDays, week, plan, save, close: leave };
  const actions = [{ label: 'Change the plan', onPress: open }];
  return (
    <Part isFramed name="Your week" heading={`The week from ${formatDay(week)}`}>
      {isPlanning && <Planner {...planner} />}
      {plan && !isPlanning && (
        <>
          <p>{describeMode(plan.mode)}</p>
          {entries.length === 0 && <p>Nothing planned, on purpose.</p>}
          <ShortList name="For this week" items={entries} limit={MOST_OBJECTIVES}>
            {(entry) => <PlannedEntry {...{ entry, data, clock, taskActions }} />}
          </ShortList>
          <ButtonRow look="quiet" name="Your plan" actions={actions} />
        </>
      )}
    </Part>
  );
}
