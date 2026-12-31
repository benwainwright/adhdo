import {
  findLastWeek,
  findLocalDate,
  findPlanSize,
  isKeptSmall,
  MODES,
  MOST_OBJECTIVES,
  type Clock,
  type Mode,
  type WeeklyPlan,
} from '@starter/core';
import { useState } from 'react';
import type { WeekData } from '#src/data/week/useWeekData.ts';
import {
  countStillToDo,
  keepExisting,
  listChoices,
  listPlanned,
  listProposed,
} from './list-entries.ts';

export interface PlannerOptions {
  readonly data: WeekData;
  readonly week: string;
  readonly plan: WeeklyPlan | undefined;
  readonly clock: Clock;
  readonly usualMode?: Mode | undefined;
  readonly freeDays?: number | undefined;
  readonly save: (plan: WeeklyPlan) => Promise<unknown>;
}

type ChoosingOptions = Omit<PlannerOptions, 'save'>;

function findStart({ data, plan, week, usualMode = 'steady' }: ChoosingOptions) {
  const lastWeek = plan === undefined ? findLastWeek(data, week) : undefined;
  const { pace, most, carried } = lastWeek ?? {};
  return { pace, most, carried, mode: plan?.mode ?? (pace === 'stopped' ? 'recovery' : usualMode) };
}

function useMode(options: ChoosingOptions) {
  const { data, plan, clock, freeDays } = options;
  const { pace, most, carried, mode: firstMode } = findStart(options);
  const [mode, setMode] = useState<Mode>(firstMode);
  const [hasSwitched, setHasSwitched] = useState(false);
  const [entries, setEntries] = useState(() =>
    plan ? listPlanned(plan, data) : listProposed({ data, mode, freeDays, most, carried }, clock),
  );
  return {
    mode,
    pace: hasSwitched ? undefined : pace,
    entries,
    setEntries,
    switchMode: (value: string) => {
      const next = MODES.find((each) => each === value) ?? 'steady';
      setMode(next);
      setHasSwitched(true);
      setEntries(listProposed({ data, mode: next, freeDays, carried }, clock));
    },
  };
}

function useChosen(options: ChoosingOptions) {
  const { data, clock, freeDays } = options;
  const { entries, setEntries, ...choosing } = useMode(options);
  const [wanted, setWanted] = useState('');
  const chosen = keepExisting(entries, data);
  const taken = new Set(chosen.map(({ id }) => id));
  const others = listChoices(data, clock).filter(({ id }) => !taken.has(id));
  const choices = chosen.length >= MOST_OBJECTIVES ? [] : others;
  return {
    ...choosing,
    chosen,
    choices,
    waitingCount: others.length,
    isTooMuch: countStillToDo(chosen) > findPlanSize(choosing.mode, freeDays),
    wanted,
    setWanted,
    leaveOut: (id: string) => {
      setEntries((current) => current.filter((each) => each.id !== id));
    },
    addWanted: () => {
      setEntries((current) => [...current, ...choices.filter(({ id }) => id === wanted)]);
      setWanted('');
    },
  };
}

export function usePlanner({ save, ...options }: PlannerOptions) {
  const { week, plan, clock, freeDays } = options;
  const choosing = useChosen(options);
  const [reflection, setReflection] = useState(plan?.reflection ?? '');
  const [isSaving, setIsSaving] = useState(false);

  const submit = async () => {
    const { mode, chosen } = choosing;
    setIsSaving(true);
    const objectives = chosen.map(({ kind, id }) => ({ kind, id }));
    const checkedOn = findLocalDate(clock.now, clock.timeZone);
    const answers = { reflection: reflection.trim(), checkedOn, carried: [] };
    await save({ week, mode, objectives, ...answers });
    setIsSaving(false);
  };

  const isSmallToFit = plan === undefined && isKeptSmall(choosing.mode, freeDays);

  return { ...choosing, isSmallToFit, reflection, setReflection, isSaving, submit };
}
