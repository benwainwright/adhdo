import type { Hold, Reason, TaskScore } from '@starter/core';
import { formatAddedPoints, formatPoints } from '#src/lib/format.ts';

const REASON_TEXT = new Map<Reason, string>([
  ['planned', 'You chose it for this week'],
  ['hoped', 'You were hoping to do it around now'],
  ['opened', 'You were leaving it until about now'],
  ['deadline', 'It has a real deadline coming up'],
  ['deadline-step', 'It’s a step towards a real deadline'],
  ['matters', 'It matters a lot'],
  ['nice-to-do', 'It’s only nice to do'],
  ['step', 'It’s a small step in something bigger'],
  ['project', 'It moves a project along'],
  ['project-matters', 'Its project matters a lot'],
  ['project-nice-to-do', 'Its project is only nice to do'],
  ['age', 'It’s been on your list for a while'],
  ['tiring', 'It takes a lot of energy, so it comes up when you have some'],
  ['no-time', 'It needs a good while, so it comes up when you have one'],
  ['dreaded', 'You’ve been dreading it'],
  ['uses-energy', 'It makes good use of your energy'],
]);

const HOLD_TEXT = new Map<Hold, string>([
  ['deadline-risk', 'it’s with your real deadlines instead.'],
  ['waiting', 'it’s waiting on someone.'],
  ['finished', 'it’s finished.'],
  ['blocked', 'something else has to be done first.'],
  ['deferred', 'you put it off until later.'],
  ['not-yet', 'today isn’t one of its days.'],
  ['parent', 'the task it belongs to is resting.'],
  ['project', 'its project isn’t active.'],
  ['steps', 'its steps are suggested instead.'],
  ['put-off', 'you’ve put it off a few times and it could do with a second look.'],
]);

const describeHold = (hold: Hold | null) =>
  hold === null
    ? ''
    : ['It isn’t being suggested at the moment, as', HOLD_TEXT.get(hold)].join(' ');

export const describeScore = ({ total, parts, hold }: TaskScore) => ({
  total: formatPoints(total),
  hold: describeHold(hold),
  parts: parts.map(({ reason, points }) => ({
    text: REASON_TEXT.get(reason),
    points: formatAddedPoints(points),
  })),
});
