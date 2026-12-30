import { Ellipsis } from 'lucide-react';
import styles from './MainMenu.module.css';

interface MoreButtonProperties {
  readonly controls: string;
  readonly isOpen: boolean;
  readonly hasCurrent: boolean;
  readonly toggle: () => void;
}

export function MoreButton({ controls, isOpen, hasCurrent, toggle }: MoreButtonProperties) {
  return (
    <li className={styles['more']}>
      <button
        type="button"
        aria-expanded={isOpen}
        aria-controls={controls}
        className={hasCurrent ? styles['current'] : styles['link']}
        onClick={toggle}
      >
        <Ellipsis />
        More
      </button>
    </li>
  );
}
