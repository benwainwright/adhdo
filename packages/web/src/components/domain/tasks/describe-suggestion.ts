import type { Clock, Reason, Suggestion } from '@starter/core';
import { describeDeadline, describeEffort } from './describe-task.ts';

const REASON_TEXT = new Map<Reason, string>([
  ['planned', 'You chose this for this week'],
  ['carried', 'You wanted to carry this on'],
  ['hoped', 'You were hoping to do this around now'],
  ['opened', 'You were leaving this until about now'],
  ['deadline-step', 'A step towards a real deadline'],
  ['matters', 'This matters a lot to you'],
  ['step', 'A small step in something bigger'],
  ['project', 'Moves a project along'],
  ['project-matters', 'Part of a project that matters a lot to you'],
  ['age', 'It’s been waiting for a good moment'],
  ['ready', 'Ready when you are'],
  ['interval', 'Worth doing again about now'],
  ['new', 'Worth doing at some point'],
  ['next-step', 'What’s the next small step?'],
  ['needs-start', 'This felt too much whole, so just find a first step'],
  ['tiring', 'This takes it out of you, and you have some energy now'],
  ['no-time', 'This needs a good while, and you have one now'],
  ['dreaded', 'You’ve been dreading this. It’s the only one like it here'],
]);

const describeReason = ({ reason, source }: Suggestion, clock: Clock) =>
  reason === 'deadline' && source.kind === 'task'
    ? describeDeadline(source.task, clock)
    : REASON_TEXT.get(reason);

export const describeSuggestion = (suggestion: Suggestion, clock: Clock) =>
  [describeReason(suggestion, clock), describeEffort(suggestion)].filter(Boolean).join(' · ');
