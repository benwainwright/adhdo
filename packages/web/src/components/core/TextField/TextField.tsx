import { Input } from 'antd';
import styles from './TextField.module.css';

interface TextFieldProperties {
  readonly name: string;
  readonly label: string;
  readonly type: 'email' | 'password' | 'text';
  readonly autoComplete: 'username' | 'current-password' | 'new-password' | 'off';
  readonly minLength?: number;
  readonly maxLength?: number;
  readonly value: string;
  readonly onChange: (value: string) => void;
}

export function TextField({ name, label, onChange, ...properties }: TextFieldProperties) {
  return (
    <div className={styles['field']}>
      <label htmlFor={name}>{label}</label>
      <Input
        {...properties}
        required
        id={name}
        name={name}
        size="large"
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
    </div>
  );
}
