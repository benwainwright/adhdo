import type { NewResponsibility, Responsibility } from '@starter/core';
import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';
import {
  describeResponsibilityProblem,
  parseResponsibilityValues,
  toResponsibilityValues,
} from './responsibility-form-values.ts';

export interface ResponsibilityFormOptions {
  readonly start: Partial<Responsibility>;
  readonly save: (details: Omit<NewResponsibility, 'id'>) => Promise<unknown>;
}

export const useResponsibilityForm = ({ start, save }: ResponsibilityFormOptions) =>
  useDetailsForm({
    start: () => toResponsibilityValues(start),
    parse: parseResponsibilityValues,
    explain: describeResponsibilityProblem,
    save,
  });
