import type { Mode } from '@starter/core';

export const MODE_OPTIONS = [
  { value: 'recovery', label: 'Recovering: very little' },
  { value: 'steady', label: 'Steady: a few things' },
  { value: 'momentum', label: 'On a roll: a bit more' },
];

export function describeMode(mode: Mode) {
  switch (mode) {
    case 'recovery': {
      return 'A week for recovering. Very little is plenty.';
    }
    case 'steady': {
      return 'A steady week, with a few things you’d like to do.';
    }
    case 'momentum': {
      return 'A week with a bit more in it, while you’re on a roll.';
    }
  }
}
