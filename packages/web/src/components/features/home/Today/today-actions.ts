import type { NewCheckIn, Responsibility, ResponsibilityChange, WeekRecord } from '@starter/core';
import type { ReactNode } from 'react';
import type { SecondLookActions } from '#src/components/domain/tasks/SecondLook/second-look-actions.ts';
import type { Outcome } from '#src/data/useCommands.ts';
import type { PlanActions } from '#src/data/week/plan-actions.ts';

type Saved = Promise<Outcome>;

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
  readonly plans: PlanActions;
}

export interface TodayData extends WeekRecord {
  readonly checkIn: SavedAnswer | null;
}

export interface SuggestionControls {
  readonly about: ReactNode;
  readonly today: string;
  readonly actions: TodayActions;
  readonly skip: () => void;
  readonly keepPlace: () => void;
}
