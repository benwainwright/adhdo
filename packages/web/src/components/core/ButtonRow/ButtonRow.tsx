import { Button } from '#src/components/core/Button.tsx';
import styles from './ButtonRow.module.css';

export interface Action {
  readonly label: string;
  readonly isMain?: boolean;
  readonly onPress: () => void;
}

interface ButtonRowProperties {
  readonly name: string;
  readonly subject?: string;
  readonly actions: readonly Action[];
}

export function ButtonRow({ name, subject, actions }: ButtonRowProperties) {
  return (
    <div role="group" aria-label={name} className={styles['row']}>
      {actions.map(({ label, ...action }) => (
        <Button
          key={label}
          {...action}
          label={label}
          description={subject === undefined ? label : `${label}: ${subject}`}
        />
      ))}
    </div>
  );
}
