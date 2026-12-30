import type { ReactNode } from 'react';
import { NoticePlace } from './notice-place.ts';
import styles from './NoticeArea.module.css';
import { useNoticeArea } from './useNoticeArea.ts';

export function NoticeArea({ children }: { readonly children: ReactNode }) {
  const { place, setPlace } = useNoticeArea();
  return (
    <NoticePlace value={place}>
      {children}
      <div ref={setPlace} className={styles['area']} />
    </NoticePlace>
  );
}
