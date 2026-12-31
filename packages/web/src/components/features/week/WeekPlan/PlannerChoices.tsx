import { MOST_OBJECTIVES } from '@starter/core';
import { X } from 'lucide-react';
import { Button } from '#src/components/core/Button.tsx';
import { SelectField } from '#src/components/core/SelectField.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { describePace, describeWaiting } from './describe-plan.ts';
import { EntryRow } from './EntryRow.tsx';
import type { usePlanner } from './usePlanner.ts';
import styles from './WeekPlan.module.css';

interface PlannerChoicesProperties {
  readonly planner: ReturnType<typeof usePlanner>;
}

function PlannerExtras({ planner }: PlannerChoicesProperties) {
  const { choices, wanted, setWanted, addWanted } = planner;
  const options = [
    { value: '', label: 'Choose something' },
    ...choices.map(({ id, title }) => ({ value: id, label: title })),
  ];
  const field = { label: 'Something else you’d like to do', value: wanted, onChange: setWanted };
  return choices.length === 0 ? null : (
    <div className={styles['adding']}>
      <SelectField {...field} options={options} />
      <Button look="quiet" label="Add" description="Add to the week" onPress={addWanted} />
    </div>
  );
}

function PlannerReasons({ planner }: PlannerChoicesProperties) {
  const { chosen, pace, isSmallToFit, isTooMuch, waitingCount } = planner;
  const lastWeek = describePace(pace);
  return (
    <>
      {lastWeek !== '' && <p>{lastWeek}</p>}
      {isSmallToFit && <p>Kept small, to fit the free time you have up to Sunday.</p>}
      {chosen.length === 0 && <p>Nothing planned. An empty week is fine too.</p>}
      {isTooMuch && <p>This is more than the week seems to have room for. What could wait?</p>}
      {waitingCount > 0 && <p>{describeWaiting(waitingCount)}</p>}
    </>
  );
}

export function PlannerChoices({ planner }: PlannerChoicesProperties) {
  const { chosen, leaveOut } = planner;
  return (
    <>
      <PlannerReasons planner={planner} />
      <ShortList name="For this week" items={chosen} limit={MOST_OBJECTIVES}>
        {(entry) => (
          <EntryRow entry={entry}>
            <Button
              look="bare"
              icon={X}
              hidesLabel="onPhones"
              label="Leave out"
              description={`Leave out: ${entry.title}`}
              onPress={() => {
                leaveOut(entry.id);
              }}
            />
          </EntryRow>
        )}
      </ShortList>
      <PlannerExtras planner={planner} />
    </>
  );
}
