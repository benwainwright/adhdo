import type { Clock } from '#src/dates.ts';
import { listCandidates } from './candidates.ts';
import { isWithinCapacity } from './menu.ts';
import type { Suggestion, Workload } from './suggestions.ts';

const LITTLE = { energy: 'low', minutes: null } as const;

export const findGentleSuggestion = (workload: Workload, clock: Clock): Suggestion | undefined =>
  listCandidates(workload, clock).find(
    (candidate) =>
      candidate.source.kind !== 'project' &&
      candidate.reason !== 'needs-start' &&
      isWithinCapacity(candidate, LITTLE),
  );
