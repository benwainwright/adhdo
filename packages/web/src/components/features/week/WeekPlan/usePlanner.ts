import { MODES, MOST_OBJECTIVES, type Clock, type Mode, type WeeklyPlan } from '@starter/core';
import { useState } from 'react';
import { listChoices, listPlanned, listProposed, type WeekData } from './list-entries.ts';

export interface PlannerOptions {
  readonly data: WeekData;
  readonly week: string;
  readonly plan: WeeklyPlan | undefined;
  readonly clock: Clock;
  readonly usualMode?: Mode | undefined;
  readonly save: (plan: WeeklyPlan) => Promise<unknown>;
}

type ChoosingOptions = Omit<PlannerOptions, 'week' | 'save'>;

function useChosen({ data, plan, clock, usualMode = 'steady' }: ChoosingOptions) {
  const [mode, setMode] = useState<Mode>(plan?.mode ?? usualMode);
  const [chosen, setChosen] = useState(() =>
    plan ? listPlanned(plan, data) : listProposed({ data, mode }, clock),
  );
  const [wanted, setWanted] = useState('');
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
      setChosen(listProposed({ data, mode: next }, clock));
    },
    leaveOut: (id: string) => {
      setChosen((current) => current.filter((each) => each.id !== id));
    },
    addWanted: () => {
      setChosen((current) => [...current, ...choices.filter(({ id }) => id === wanted)]);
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

  return { ...choosing, reflection, setReflection, isSaving, submit };
}
