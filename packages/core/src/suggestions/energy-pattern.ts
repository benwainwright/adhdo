import { isWeekday, WEEKDAYS, type Weekday } from '#src/dates.ts';
import type { NewCheckIn } from './check-ins.ts';

const LEAST_ANSWERS = 3;
const TIRING_SHARE = 0.6;

function listLastAnswers(newestFirst: readonly NewCheckIn[]) {
  const seen = new Set<string>();
  return newestFirst.filter(({ on }) => {
    const isLast = !seen.has(on);
    seen.add(on);
    return isLast;
  });
}

const isTired = ({ energy }: NewCheckIn) => energy === 'low' || energy === 'rest';

export function listTiringWeekdays(newestFirst: readonly NewCheckIn[]): readonly Weekday[] {
  const answers = listLastAnswers(newestFirst);
  return WEEKDAYS.filter((weekday) => {
    const onThatDay = answers.filter(({ on }) => isWeekday(on, weekday));
    const tired = onThatDay.filter((answer) => isTired(answer));
    return onThatDay.length >= LEAST_ANSWERS && tired.length >= onThatDay.length * TIRING_SHARE;
  });
}
