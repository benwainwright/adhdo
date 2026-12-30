import { findLocalDate, isPaused, type Clock } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { formatDay } from '#src/lib/format.ts';

export interface ReminderBreakProperties {
  readonly pausedUntil: string | null;
  readonly clock: Clock;
  readonly notice: NoticeProperties;
  readonly takeBreak: () => void;
  readonly endBreak: () => void;
}

export function ReminderBreak({
  pausedUntil,
  clock: { now, timeZone },
  notice,
  takeBreak,
  endBreak,
}: ReminderBreakProperties) {
  const isOnBreak = isPaused({ pausedUntil }, findLocalDate(now, timeZone));
  return (
    <Part isFramed name="A break from reminders">
      <p>
        {isOnBreak
          ? `You’re having a break until ${formatDay(String(pausedUntil))}. Only real deadlines will come through.`
          : 'Need some quiet? Check-ins can stop for a week. Only real deadlines will come through.'}
      </p>
      <div>
        {isOnBreak ? (
          <Button look="quiet" label="End the break" onPress={endBreak} />
        ) : (
          <Button look="quiet" label="Take a week off" onPress={takeBreak} />
        )}
      </div>
      <Notice {...notice} />
    </Part>
  );
}
