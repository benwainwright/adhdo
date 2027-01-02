import { Check } from 'lucide-react';
import styles from './FinishedRow.module.css';

interface FinishedRowProperties {
  readonly text: string;
  readonly when: string;
}

export function FinishedRow({ text, when }: FinishedRowProperties) {
  return (
    <div className={styles['row']}>
      <span className={styles['tick']}>
        <Check />
      </span>
      <p className={styles['text']}>{text}</p>
      <p className={styles['when']}>{when}</p>
    </div>
  );
}
