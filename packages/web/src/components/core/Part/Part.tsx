import type { ReactNode } from 'react';
import styles from './Part.module.css';

interface PartProperties {
  readonly name: string;
  readonly heading?: string;
  readonly children: ReactNode;
}

export function Part({ name, heading = name, children }: PartProperties) {
  return (
    <section aria-label={name} className={styles['part']}>
      {heading !== '' && <h2>{heading}</h2>}
      {children}
    </section>
  );
}
