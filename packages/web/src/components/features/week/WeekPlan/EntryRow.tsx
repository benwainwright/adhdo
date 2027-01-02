import type { ReactNode } from 'react';
import { DoneButton } from '#src/components/core/DoneButton/DoneButton.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import type { Entry } from './list-entries.ts';
import styles from './WeekPlan.module.css';

interface EntryRowProperties {
  readonly entry: Entry;
  readonly finish?: () => void;
  readonly below?: ReactNode;
  readonly children?: ReactNode;
}

export function EntryRow({ entry, finish, below, children }: EntryRowProperties) {
  const { title, text } = entry;
  return (
    <div className={styles['entry']}>
      {finish && <DoneButton subject={title} onPress={finish} />}
      <div className={styles['about']}>
        <p className={styles['title']}>{title}</p>
        <Meta items={[text]} />
      </div>
      {children}
      {below !== undefined && <div className={styles['below']}>{below}</div>}
    </div>
  );
}
