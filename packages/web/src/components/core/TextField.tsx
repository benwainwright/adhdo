import { Input } from 'antd';
import { useId } from 'react';
import { Field } from './Field/Field.tsx';

interface TextFieldProperties {
  readonly name?: string;
  readonly label: string;
  readonly type?: 'email' | 'password' | 'text' | 'date' | 'time' | 'number';
  readonly autoComplete?: 'username' | 'current-password' | 'new-password' | 'off';
  readonly required?: boolean;
  readonly autoFocus?: boolean;
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly min?: number;
  readonly max?: number;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export function TextField({
  label,
  type = 'text',
  autoComplete = 'off',
  onChange,
  ...properties
}: TextFieldProperties) {
  const id = useId();
  return (
    <Field id={id} label={label}>
      <Input
        {...properties}
        id={id}
        type={type}
        autoComplete={autoComplete}
        size="large"
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </Field>
  );
}
