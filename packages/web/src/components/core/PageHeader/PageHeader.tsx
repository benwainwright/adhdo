import type { ReactNode } from 'react';
import styles from './PageHeader.module.css';
import { usePageTitle } from './usePageTitle.ts';

interface PageHeaderProperties {
  readonly title: string;
  readonly hint?: string;
  readonly children?: ReactNode;
}

export function PageHeader({ title, hint = '', children }: PageHeaderProperties) {
  usePageTitle(title);
  return (
    <header className={styles['header']}>
      <div>
        <h1>{title}</h1>
        {hint !== '' && <p className={styles['hint']}>{hint}</p>}
      </div>
      {children}
    </header>
  );
}
