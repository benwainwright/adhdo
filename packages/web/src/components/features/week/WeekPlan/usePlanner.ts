import {
  isKeptSmall,
  MODES,
  MOST_OBJECTIVES,
  type Clock,
  type Mode,
  type WeeklyPlan,
} from '@starter/core';
import { useState } from 'react';
import type { WeekData } from '#src/data/week/useWeekData.ts';
import { keepExisting, listChoices, listPlanned, listProposed } from './list-entries.ts';

export interface PlannerOptions {
  readonly data: WeekData;
  readonly week: string;
  readonly plan: WeeklyPlan | undefined;
  readonly clock: Clock;
  readonly usualMode?: Mode | undefined;
  readonly freeDays?: number | undefined;
  readonly save: (plan: WeeklyPlan) => Promise<unknown>;
}

type ChoosingOptions = Omit<PlannerOptions, 'week' | 'save'>;

function useChosen({ data, plan, clock, usualMode = 'steady', freeDays }: ChoosingOptions) {
  const [mode, setMode] = useState<Mode>(plan?.mode ?? usualMode);
  const [entries, setEntries] = useState(() =>
    plan ? listPlanned(plan, data) : listProposed({ data, mode, freeDays }, clock),
  );
  const [wanted, setWanted] = useState('');
  const chosen = keepExisting(entries, data);
  const taken = new Set(chosen.map(({ id }) => id));
  const isFull = chosen.length >= MOST_OBJECTIVES;
  const choices = isFull ? [] : listChoices(data, clock).filter(({ id }) => !taken.has(id));

  return {
    mode,
    chosen,
    choices,
    wanted,
    setWanted,
    switchMode: (value: string) => {
      const next = MODES.find((each) => each === value) ?? 'steady';
      setMode(next);
      setEntries(listProposed({ data, mode: next, freeDays }, clock));
    },
    leaveOut: (id: string) => {
      setEntries((current) => current.filter((each) => each.id !== id));
    },
    addWanted: () => {
      setEntries((current) => [...current, ...choices.filter(({ id }) => id === wanted)]);
      setWanted('');
    },
  };
}

export function usePlanner({ week, save, ...options }: PlannerOptions) {
  const choosing = useChosen(options);
  const [reflection, setReflection] = useState(options.plan?.reflection ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    const { mode, chosen } = choosing;
    setIsSaving(true);
    const objectives = chosen.map(({ kind, id }) => ({ kind, id }));
    await save({ week, mode, objectives, reflection: reflection.trim() });
    setIsSaving(false);
  };

  const isSmallToFit = options.plan === undefined && isKeptSmall(choosing.mode, options.freeDays);

  return { ...choosing, isSmallToFit, reflection, setReflection, isSaving, submit };
}
