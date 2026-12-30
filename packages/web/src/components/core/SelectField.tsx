import { useId } from 'react';
import { Field } from './Field/Field.tsx';
import styles from './Field/Field.module.css';

export interface Option {
  readonly value: string;
  readonly label: string;
}

interface SelectFieldProperties {
  readonly label: string;
  readonly options: readonly Option[];
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export function SelectField({ label, options, value, onChange }: SelectFieldProperties) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <select
        id={id}
        className={styles['control']}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </Field>
  );
}
