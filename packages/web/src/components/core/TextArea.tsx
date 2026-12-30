import { useId } from 'react';
import { Field } from './Field/Field.tsx';
import styles from './Field/Field.module.css';

interface TextAreaProperties {
  readonly label: string;
  readonly maxLength: number;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export function TextArea({ label, maxLength, value, onChange }: TextAreaProperties) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <textarea
        id={id}
        className={styles['control']}
        rows={3}
        maxLength={maxLength}
        value={value}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </Field>
  );
}
