import { useState } from 'react';

interface DetailsFormOptions<Values, Details> {
  readonly start: () => Values;
  readonly parse: (values: Values) => Details | undefined;
  readonly explain: (values: Values) => string;
  readonly save: (details: Details) => Promise<unknown>;
}

export function useDetailsForm<Values, Details>({
  start,
  parse,
  explain,
  save,
}: DetailsFormOptions<Values, Details>) {
  const [values, setValues] = useState(start);
  const [problem, setProblem] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const setValue = (changed: Partial<Values>) => {
    setValues((current) => ({ ...current, ...changed }));
  };

  const submit = async () => {
    const details = parse(values);
    if (details === undefined) {
      setProblem(explain(values));
      return;
    }
    setProblem('');
    setIsSaving(true);
    await save(details);
    setIsSaving(false);
  };

  return { values, problem, isSaving, setValue, submit };
}
