import { isOpportunity, type NewResponsibility, type Responsibility } from '@starter/core';
import type { Outcome } from '#src/data/useCommands.ts';
import { useAdding } from '#src/hooks/useAdding.ts';

interface ResponsibilityListOptions {
  readonly responsibilities: readonly Responsibility[];
  readonly today: string;
  readonly add: (details: Omit<NewResponsibility, 'id'>) => Promise<Outcome>;
}

const NOW = 'Worth doing';
const LATER = 'Not yet';
const PAUSED = 'Paused';
const DELETED = 'Deleted';

export function useResponsibilityList({ responsibilities, today, add }: ResponsibilityListOptions) {
  const findGroup = (responsibility: Responsibility) => {
    switch (responsibility.status) {
      case 'paused': {
        return PAUSED;
      }
      case 'archived': {
        return DELETED;
      }
      case 'active': {
        return isOpportunity(responsibility, today) ? NOW : LATER;
      }
    }
  };
  const groups = [NOW, LATER, PAUSED, DELETED]
    .map((name) => ({
      name,
      responsibilities: responsibilities.filter((each) => findGroup(each) === name),
    }))
    .filter((group) => group.responsibilities.length > 0);
  return { groups, ...useAdding(add) };
}
