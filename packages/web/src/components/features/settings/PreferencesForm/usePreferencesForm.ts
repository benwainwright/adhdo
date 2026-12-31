import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';
import {
  describePreferenceProblem,
  parsePreferenceValues,
  toPreferenceValues,
  type PreferenceDetails,
} from './preferences-form-values.ts';

export interface PreferencesFormOptions {
  readonly start: PreferenceDetails;
  readonly save: (details: PreferenceDetails) => Promise<unknown>;
}

export const usePreferencesForm = ({ start, save }: PreferencesFormOptions) =>
  useDetailsForm({
    start: () => toPreferenceValues(start),
    parse: parsePreferenceValues,
    explain: describePreferenceProblem,
    save,
  });
