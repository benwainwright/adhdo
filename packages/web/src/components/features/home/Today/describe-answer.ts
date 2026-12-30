import type { NewCheckIn } from '@starter/core';
import { formatMinutes } from '#src/lib/format.ts';

function describeEnergy(energy: NewCheckIn['energy']) {
  switch (energy) {
    case 'rest': {
      return 'You’re resting today. That counts';
    }
    case 'low': {
      return 'Low energy today';
    }
    case 'medium': {
      return 'Medium energy today';
    }
    case 'high': {
      return 'High energy today';
    }
  }
}

export const describeAnswer = ({ energy, minutes }: Pick<NewCheckIn, 'energy' | 'minutes'>) =>
  minutes === null
    ? `${describeEnergy(energy)}.`
    : `${describeEnergy(energy)}, with up to ${formatMinutes(minutes)}.`;
