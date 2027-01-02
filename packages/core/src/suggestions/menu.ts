import type { Energy } from './check-ins.ts';
import type { Candidate, Factor } from './suggestions.ts';

export const LONGEST_MENU = 3;
const LOW_ENERGY_MINUTES = 30;

const LEVELS = ['unknown', 'low', 'medium', 'high'];
const ENERGY_LEVELS = ['rest', 'low', 'medium', 'high'];
const MEDIUM_EFFORT_POINTS = 0.75;
const HIGH_EFFORT_POINTS = 1.5;
const EFFORT_POINTS = new Map([
  ['medium', MEDIUM_EFFORT_POINTS],
  ['high', HIGH_EFFORT_POINTS],
]);

export interface Capacity {
  readonly energy: Energy;
  readonly minutes: number | null;
  readonly freeMinutes?: number | undefined;
}

const findLimit = ({ energy, minutes, freeMinutes = Infinity }: Capacity) =>
  Math.min(minutes ?? (energy === 'low' ? LOW_ENERGY_MINUTES : Infinity), freeMinutes);

export const isWithinCapacity = (
  { effort, roomMinutes }: Pick<Candidate, 'effort' | 'roomMinutes'>,
  capacity: Capacity,
) =>
  LEVELS.indexOf(effort) <= ENERGY_LEVELS.indexOf(capacity.energy) &&
  roomMinutes <= findLimit(capacity);

export const findEnergyFactor = ({ effort }: Pick<Candidate, 'effort'>): Factor => ({
  reason: 'uses-energy',
  points: EFFORT_POINTS.get(effort) ?? 0,
});

const findMenuScore = (candidate: Candidate) =>
  candidate.score + findEnergyFactor(candidate).points;

const sortByEnergyUse = (fitting: readonly Candidate[]) =>
  fitting.toSorted((first, second) => findMenuScore(second) - findMenuScore(first));

function findNext(chosen: readonly Candidate[], ranked: readonly Candidate[]) {
  const free = ranked.filter(({ bundle }) => chosen.every((other) => other.bundle !== bundle));
  return free.find(({ group }) => chosen.every((other) => other.group !== group)) ?? free[0];
}

function addMinutes(candidates: readonly Candidate[]) {
  let total = 0;
  for (const { estimateMinutes } of candidates) {
    total += estimateMinutes ?? 0;
  }
  return total;
}

const findTimeTogether = ({ minutes, freeMinutes = Infinity }: Capacity) =>
  Math.min(minutes ?? Infinity, freeMinutes);

const keepWithin = (candidates: readonly Candidate[], minutes: number) =>
  candidates.filter((_candidate, index) => addMinutes(candidates.slice(0, index + 1)) <= minutes);

interface Choices {
  readonly ranked: readonly Candidate[];
  readonly most: number;
  readonly minutes?: number;
}

export function buildMenu(chosen: readonly Candidate[], choices: Choices): readonly Candidate[] {
  const { ranked, most, minutes = Infinity } = choices;
  const affordable = ranked.filter((candidate) => addMinutes([...chosen, candidate]) <= minutes);
  const next = chosen.length < most ? findNext(chosen, affordable) : undefined;
  return next === undefined ? chosen : buildMenu([...chosen, next], choices);
}

interface MenuOptions extends Capacity {
  readonly candidates: readonly Candidate[];
  readonly shown: readonly string[];
  readonly rejected: readonly string[];
  readonly most?: number;
  readonly minutesTogether?: number | null | undefined;
}

export function chooseMenu({
  candidates,
  shown,
  rejected,
  most = LONGEST_MENU,
  minutesTogether,
  ...capacity
}: MenuOptions) {
  const offered = candidates.filter(({ id }) => !rejected.includes(id));
  const fitting = offered.filter((candidate) => isWithinCapacity(candidate, capacity));
  const kept = shown.flatMap((id) => fitting.filter((candidate) => candidate.id === id));
  const minutes = findTimeTogether(
    minutesTogether === undefined ? capacity : { ...capacity, minutes: minutesTogether },
  );
  const choices = { ranked: sortByEnergyUse(fitting), most, minutes };
  const start = keepWithin(kept, minutes).slice(0, most);
  return {
    menu: capacity.energy === 'rest' ? [] : buildMenu(start, choices),
    tooBig: offered.find(
      (candidate) => candidate.source.kind === 'task' && !isWithinCapacity(candidate, capacity),
    ),
  };
}
