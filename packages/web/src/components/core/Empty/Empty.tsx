import type { LucideIcon } from 'lucide-react';
import styles from './Empty.module.css';

interface EmptyProperties {
  readonly icon: LucideIcon;
  readonly text: string;
}

export function Empty({ icon: Icon, text }: EmptyProperties) {
  return (
    <div className={styles['empty']}>
      <Icon />
      <p>{text}</p>
    </div>
  );
}
