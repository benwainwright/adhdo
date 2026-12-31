import { LONGEST_TITLE, MOST_STEPS } from '@starter/core';
import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';

export interface SplitFormOptions {
  readonly save: (titles: readonly string[]) => Promise<unknown>;
}

const listLines = (text: string) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

function parseSteps({ text }: { readonly text: string }) {
  const titles = listLines(text);
  const isPossible =
    titles.length > 0 &&
    titles.length <= MOST_STEPS &&
    titles.every(({ length }) => length <= LONGEST_TITLE);
  return isPossible ? titles : undefined;
}

export const useSplitForm = ({ save }: SplitFormOptions) =>
  useDetailsForm({
    start: () => ({ text: '' }),
    parse: parseSteps,
    explain: ({ text }) =>
      text.trim() === ''
        ? 'Write at least one small step.'
        : `Keep it to ${String(MOST_STEPS)} short steps. You can always add more later.`,
    save,
  });
