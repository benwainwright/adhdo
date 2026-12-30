import type { ReactNode } from 'react';
import type { Entry } from './list-entries.ts';
import styles from './WeekPlan.module.css';

interface EntryRowProperties {
  readonly entry: Entry;
  readonly children?: ReactNode;
}

export function EntryRow({ entry: { title, text }, children }: EntryRowProperties) {
  return (
    <div className={styles['entry']}>
      <div>
        <p className={styles['title']}>{title}</p>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}
