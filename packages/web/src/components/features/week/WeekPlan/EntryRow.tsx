import type { ReactNode } from 'react';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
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
        <Meta items={[text]} />
      </div>
      {children}
    </div>
  );
}
