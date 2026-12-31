import { NO_CALENDAR } from '@starter/core';
import { useSearchParams } from 'react-router';
import { client } from '#src/data/client.ts';
import { useCommands } from '#src/data/useCommands.ts';
import { useClock } from '#src/hooks/useClock.ts';
import { useCalendar } from './useCalendar.ts';

const NOT_CONNECTED = { text: 'Your calendar didn’t connect. You can try again.' };

export function useCalendarSettings() {
  const { state, retry } = useCalendar();
  const clock = useClock();
  const [search] = useSearchParams();
  const { notice, run } = useCommands();
  const hasJustFailed = search.get('calendar') === 'failed' && notice.text === '';
  return {
    state,
    clock,
    retry,
    notice: hasJustFailed ? NOT_CONNECTED : notice,
    disconnect: () =>
      void run({
        send: () => client.api.calendar.$delete(),
        expect: (cache) => {
          cache.setQueryData(['calendar'], { ...NO_CALENDAR, kind: 'disconnected' });
        },
        done: 'Disconnected. ADHDo has forgotten what was in your calendar.',
        failed: 'Couldn’t disconnect your calendar. You can try again.',
      }),
  };
}
