import { findLocalDate, findWeekCheck } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { describeProgress } from './describe-week.ts';
import {
  listProgressActions,
  type AnsweringOptions,
  type WeekCheckInOptions,
} from './list-progress-actions.ts';
import { WrapUp } from './WrapUp.tsx';

function ProgressCheck(options: AnsweringOptions) {
  return (
    <Part isFramed name="How’s the week going?">
      <p>{describeProgress(options.check)}</p>
      <p>How are you feeling about the rest of it?</p>
      <ButtonRow name="About the rest of the week" actions={listProgressActions(options)} />
    </Part>
  );
}

export function WeekCheckIn(options: WeekCheckInOptions) {
  const { record, clock } = options;
  const check = findWeekCheck(record, findLocalDate(clock.now, clock.timeZone));
  if (check === undefined) {
    return null;
  }
  return check.moment === 'progress' ? (
    <ProgressCheck {...options} check={check} />
  ) : (
    <WrapUp {...options} check={check} />
  );
}
