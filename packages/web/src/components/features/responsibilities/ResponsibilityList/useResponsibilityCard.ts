import {
  findSkipDate,
  isOpportunity,
  type NewResponsibility,
  type Responsibility,
  type ResponsibilityChange,
} from '@starter/core';
import type { Outcome } from '#src/data/useCommands.ts';
import { usePanels } from '#src/hooks/usePanels.ts';

type Saved = Promise<Outcome>;

export interface ResponsibilityCardActions {
  readonly update: (responsibility: Responsibility, change: ResponsibilityChange) => Saved;
  readonly complete: (responsibility: Responsibility, today: string) => Saved;
  readonly save: (responsibility: Responsibility, details: Omit<NewResponsibility, 'id'>) => Saved;
}

export interface ResponsibilityCardProperties {
  readonly responsibility: Responsibility;
  readonly today: string;
  readonly actions: ResponsibilityCardActions;
}

export function useResponsibilityCard({
  responsibility,
  today,
  actions,
}: ResponsibilityCardProperties) {
  const { panel, leave, switchTo } = usePanels<'defer' | 'edit' | 'more'>();
  const run = (change: ResponsibilityChange) => {
    leave();
    void actions.update(responsibility, change);
  };
  return {
    panel,
    leave,
    switchTo,
    run,
    isDue: isOpportunity(responsibility, today),
    skip: () => {
      run({ kind: 'defer', until: findSkipDate(responsibility, today) });
    },
    finish: () => {
      leave();
      void actions.complete(responsibility, today);
    },
    save: async (details: Omit<NewResponsibility, 'id'>) => {
      if ((await actions.save(responsibility, details)) === 'saved') {
        leave();
      }
    },
  };
}
