import { expect, it } from 'bun:test';
import { parseProjectDraft, parseTaskDraft } from '#src/lib/drafts.ts';

const ID = '7d204e30-ac77-4e20-9f51-3b4c5d6e7f80';
const NO_TASK = { title: '', notes: '', projectId: null };
const NO_PROJECT = { title: '', outcome: '' };

it('reads what was carried from a short form', () => {
  const task = { title: 'Renew', projectId: ID };
  expect(parseTaskDraft(task)).toEqual({ ...NO_TASK, ...task });
  const project = { title: 'Shelves', outcome: 'Books off the floor', inboxId: ID };
  expect(parseProjectDraft(project)).toEqual(project);
});

it('starts empty when nothing useful was carried', () => {
  expect(parseTaskDraft(null)).toEqual(NO_TASK);
  expect(parseTaskDraft({ projectId: 'elsewhere' })).toEqual(NO_TASK);
  expect(parseProjectDraft(null)).toEqual(NO_PROJECT);
});
