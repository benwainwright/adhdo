import type {
  NewCheckIn,
  Responsibility,
  ResponsibilityChange,
  TaskDetails,
  Workload,
} from '@starter/core';
import type { TaskActions } from '#src/components/domain/tasks/TaskCard/useTaskCard.ts';

type Saved = Promise<'saved' | 'failed'>;

export type Answer = Pick<NewCheckIn, 'energy' | 'minutes' | 'on'>;

export interface TodayActions {
  readonly tasks: TaskActions & { readonly add: (details: TaskDetails) => Saved };
  readonly responsibilities: {
    readonly update: (responsibility: Responsibility, change: ResponsibilityChange) => Saved;
    readonly complete: (responsibility: Responsibility, today: string) => Saved;
  };
  readonly answer: (answer: Answer) => Saved;
}

export interface TodayData extends Workload {
  readonly checkIn: Answer | null;
}

export interface SuggestionControls {
  readonly today: string;
  readonly actions: TodayActions;
  readonly skip: () => void;
}
