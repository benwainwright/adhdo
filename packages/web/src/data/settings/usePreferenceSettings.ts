import { useClock } from '#src/hooks/useClock.ts';
import { usePreferenceActions } from './usePreferenceActions.ts';
import { usePreferences } from './usePreferences.ts';

export function usePreferenceSettings() {
  const { state, choices, retry } = usePreferences();
  const clock = useClock();
  const { save, notice } = usePreferenceActions(choices, clock);
  const { takeBreak, endBreak, notice: breakNotice } = usePreferenceActions(choices, clock);
  const { pausedUntil, ...start } = choices;
  const data = {
    rest: { pausedUntil, clock, takeBreak, endBreak, notice: breakNotice },
    form: { start, save, notice },
  };
  return {
    retry,
    preferences: state.kind === 'ready' ? { kind: 'ready' as const, data } : state,
  };
}
