import { WEEKDAYS, type Weekday } from '@starter/core';
import { CheckField } from '#src/components/core/CheckField/CheckField.tsx';
import { MONDAY_FIRST, nameDay } from '#src/lib/weekdays.ts';

interface WeekdayChecksProperties {
  readonly days: readonly Weekday[];
  readonly onChange: (days: Weekday[]) => void;
}

export function WeekdayChecks({ days, onChange }: WeekdayChecksProperties) {
  const makeSwitch = (day: Weekday) => (isChecked: boolean) => {
    onChange(WEEKDAYS.filter((each) => (each === day ? isChecked : days.includes(each))));
  };
  return MONDAY_FIRST.map((day) => (
    <CheckField
      key={day}
      label={nameDay(day)}
      isChecked={days.includes(day)}
      onChange={makeSwitch(day)}
    />
  ));
}
