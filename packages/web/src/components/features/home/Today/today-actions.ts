import type { NewCheckIn, Responsibility, ResponsibilityChange, Workload } from '@starter/core';
import type { ReactNode } from 'react';
import type { SecondLookActions } from '#src/components/domain/tasks/SecondLook/second-look-actions.ts';

type Saved = Promise<'saved' | 'failed'>;

export type Answer = Pick<NewCheckIn, 'energy' | 'minutes' | 'on'>;

export interface SavedAnswer extends Answer {
  readonly id: string;
}

export interface TodayActions extends SecondLookActions {
  readonly responsibilities: {
    readonly update: (responsibility: Responsibility, change: ResponsibilityChange) => Saved;
    readonly complete: (responsibility: Responsibility, today: string) => Saved;
  };
  readonly answer: (answer: Answer) => Saved;
}

export interface TodayData extends Workload {
  readonly checkIn: SavedAnswer | null;
}

export interface SuggestionControls {
  readonly about: ReactNode;
  readonly today: string;
  readonly actions: TodayActions;
  readonly skip: () => void;
  readonly keepPlace: () => void;
}
