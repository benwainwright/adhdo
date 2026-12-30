import { Button, type ButtonAppearance } from '#src/components/core/Button.tsx';
import styles from './ButtonRow.module.css';

export interface Action extends ButtonAppearance {
  readonly label: string;
  readonly onPress: () => void;
}

interface ButtonRowProperties {
  readonly name: string;
  readonly subject?: string;
  readonly look?: ButtonAppearance['look'];
  readonly actions: readonly Action[];
}

export function ButtonRow({ name, subject, look = 'plain', actions }: ButtonRowProperties) {
  return (
    <div role="group" aria-label={name} className={styles[`row-${look}`]}>
      {actions.map(({ label, ...action }) => (
        <Button
          key={label}
          look={look}
          {...action}
          label={label}
          description={subject === undefined ? label : `${label}: ${subject}`}
        />
      ))}
    </div>
  );
}
