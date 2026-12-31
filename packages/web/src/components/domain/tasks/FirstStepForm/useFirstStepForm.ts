import { LONGEST_TITLE } from '@starter/core';
import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';

export interface FirstStepFormOptions {
  readonly save: (title: string) => Promise<unknown>;
}

function parseTitle({ title }: { readonly title: string }) {
  const trimmed = title.trim();
  return trimmed === '' || trimmed.length > LONGEST_TITLE ? undefined : trimmed;
}

export const useFirstStepForm = ({ save }: FirstStepFormOptions) =>
  useDetailsForm({
    start: () => ({ title: '' }),
    parse: parseTitle,
    explain: () => 'Write one small step. Finding a pen counts.',
    save,
  });
