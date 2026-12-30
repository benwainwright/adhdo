import type { ReactNode } from 'react';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import styles from './Part.module.css';

interface PartProperties {
  readonly name: string;
  readonly heading?: string;
  readonly isFramed?: boolean;
  readonly children: ReactNode;
}

export function Part({ name, heading = name, isFramed = false, children }: PartProperties) {
  return (
    <section aria-label={name} className={styles['part']}>
      {heading !== '' && <h2>{heading}</h2>}
      {isFramed ? <Panel>{children}</Panel> : children}
    </section>
  );
}
