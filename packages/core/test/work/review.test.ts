import { expect, it } from 'bun:test';
import { listRecentlyFinished } from '#src/index.ts';
import { CLOCK, makeProject, makeResponsibility, makeTask } from '#test/support/make-work.ts';

it('lists what was finished in the last seven days, newest first', () => {
  const finished = listRecentlyFinished(
    {
      tasks: [
        makeTask('letter', { status: 'completed', finishedAt: '2027-01-02T12:00:00.000Z' }),
        makeTask('old', { status: 'completed', finishedAt: '2026-12-28T12:00:00.000Z' }),
        makeTask('dropped', { status: 'archived', finishedAt: '2027-01-02T12:00:00.000Z' }),
        makeTask('open'),
      ],
      projects: [
        makeProject('shelves', { status: 'completed', finishedAt: '2027-01-04T12:00:00.000Z' }),
      ],
      responsibilities: [
        makeResponsibility('bathroom', { lastDoneOn: '2027-01-03' }),
        makeResponsibility('oven'),
      ],
    },
    CLOCK,
  );
  expect(finished.map(({ title }) => title)).toEqual(['shelves', 'bathroom', 'letter']);
});
