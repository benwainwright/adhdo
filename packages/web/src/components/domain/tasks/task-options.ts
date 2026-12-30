import type { Option } from '#src/components/core/SelectField.tsx';

export const EFFORT_OPTIONS: readonly Option[] = [
  { value: 'unknown', label: 'Not sure' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
];

export const IMPORTANCE_OPTIONS: readonly Option[] = [
  { value: 'low', label: 'Nice to do' },
  { value: 'normal', label: 'Matters' },
  { value: 'high', label: 'Matters a lot' },
];
