import { addDays, findLocalDate, type Clock, type Preferences } from '@starter/core';
import { client } from '#src/data/client.ts';
import { useCommands } from '#src/data/useCommands.ts';
import { formatDay } from '#src/lib/format.ts';

const DAYS_OFF = 7;

export function usePreferenceActions(current: Preferences, { now, timeZone }: Clock) {
  const { notice, run } = useCommands();
  const saveChange = (change: Partial<Preferences>, done: string) => {
    const json = { ...current, ...change };
    return run({
      send: () => client.api.preferences.$put({ json }),
      expect: (cache) => {
        cache.setQueryData(['preferences'], json);
      },
      done,
    });
  };
  return {
    notice,
    save: (change: Partial<Preferences>) => saveChange(change, 'Saved.'),
    takeBreak: () => {
      const pausedUntil = addDays(findLocalDate(now, timeZone), DAYS_OFF);
      void saveChange({ pausedUntil }, `No check-ins until ${formatDay(pausedUntil)}.`);
    },
    endBreak: () => {
      void saveChange({ pausedUntil: null }, 'Reminders can come through again.');
    },
  };
}
