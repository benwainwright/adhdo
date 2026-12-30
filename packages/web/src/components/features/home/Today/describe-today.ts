import type { Clock, NewCheckIn, Reason, Suggestion } from '@starter/core';
import { describeDeadline, describeEffort } from '#src/components/domain/tasks/describe-task.ts';
import { formatMinutes } from '#src/lib/format.ts';

const REASON_TEXT = new Map<Reason, string>([
  ['hoped', 'You were hoping to do this around now'],
  ['matters', 'This matters a lot to you'],
  ['step', 'A small step in something bigger'],
  ['project', 'Moves a project along'],
  ['age', 'It’s been waiting for a good moment'],
  ['ready', 'Ready when you are'],
  ['interval', 'Worth doing again about now'],
  ['new', 'Worth doing at some point'],
  ['next-step', 'What’s the next small step?'],
]);

const ENERGY_TEXT = {
  low: 'Low energy today',
  medium: 'Medium energy today',
  high: 'High energy today',
};

const describeReason = ({ reason, source }: Suggestion, clock: Clock) =>
  reason === 'deadline' && source.kind === 'task'
    ? describeDeadline(source.task, clock)
    : REASON_TEXT.get(reason);

export const describeSuggestion = (suggestion: Suggestion, clock: Clock) =>
  [describeReason(suggestion, clock), describeEffort(suggestion)].filter(Boolean).join(' · ');

function describeEnergy(energy: NewCheckIn['energy']) {
  switch (energy) {
    case 'rest': {
      return 'You’re resting today. That counts';
    }
    case 'low': {
      return ENERGY_TEXT.low;
    }
    case 'medium': {
      return ENERGY_TEXT.medium;
    }
    case 'high': {
      return ENERGY_TEXT.high;
    }
  }
}

export const describeAnswer = ({ energy, minutes }: Pick<NewCheckIn, 'energy' | 'minutes'>) =>
  minutes === null
    ? `${describeEnergy(energy)}.`
    : `${describeEnergy(energy)}, with up to ${formatMinutes(minutes)}.`;
