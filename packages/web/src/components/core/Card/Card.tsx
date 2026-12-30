import type { ReactNode } from 'react';
import styles from './Card.module.css';

interface CardProperties {
  readonly name: string;
  readonly children: ReactNode;
}

export function Card({ name, children }: CardProperties) {
  return (
    <article aria-label={name} className={styles['card']}>
      {children}
    </article>
  );
}
