import type { ReactNode } from 'react';
import { DoneButton } from '#src/components/core/DoneButton/DoneButton.tsx';
import styles from './Card.module.css';

interface CardProperties {
  readonly name: string;
  readonly finish?: (() => void) | undefined;
  readonly aside?: ReactNode;
  readonly below?: ReactNode;
  readonly children: ReactNode;
}

export function Card({ name, finish, aside, below, children }: CardProperties) {
  return (
    <article aria-label={name} className={styles['card']}>
      {finish && <DoneButton subject={name} onPress={finish} />}
      <div className={styles['body']}>{children}</div>
      {aside !== undefined && <div>{aside}</div>}
      {below !== undefined && <div className={styles['below']}>{below}</div>}
    </article>
  );
}
