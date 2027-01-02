import { findSkipDate, type Responsibility } from '@starter/core';
import { usePanels } from '#src/hooks/usePanels.ts';
import type { SuggestionControls } from './today-actions.ts';

export interface ResponsibilitySuggestionOptions extends SuggestionControls {
  readonly responsibility: Responsibility;
}

export function useResponsibilitySuggestion(options: ResponsibilitySuggestionOptions) {
  const { responsibility, today, actions, keepPlace } = options;
  const { panel, leave, switchTo } = usePanels<'defer'>();
  const delay = (until: string) => {
    leave();
    void actions.responsibilities.update(responsibility, { kind: 'defer', until });
  };
  const skipThisTime = () => {
    delay(findSkipDate(responsibility, today));
  };
  return {
    isPuttingOff: panel === 'defer',
    leave,
    delay,
    finish: () => {
      keepPlace();
      void actions.responsibilities.complete(responsibility, today);
    },
    menu: [
      { label: 'Do later', onPress: switchTo('defer') },
      { label: 'Skip this time', onPress: skipThisTime },
    ],
  };
}
