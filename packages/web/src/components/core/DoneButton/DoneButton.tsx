import { Check } from 'lucide-react';
import styles from './DoneButton.module.css';

interface DoneButtonProperties {
  readonly subject: string;
  readonly onPress: () => void;
}

export function DoneButton({ subject, onPress }: DoneButtonProperties) {
  return (
    <button
      type="button"
      aria-label={`Done: ${subject}`}
      className={styles['button']}
      onClick={onPress}
    >
      <span className={styles['ring']}>
        <Check />
      </span>
    </button>
  );
}
