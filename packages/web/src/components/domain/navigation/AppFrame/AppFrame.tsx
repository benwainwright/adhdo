import type { ReactNode } from 'react';
import { NoticeArea } from '#src/components/core/NoticeArea/NoticeArea.tsx';
import { MainMenu } from '#src/components/domain/navigation/MainMenu/MainMenu.tsx';
import styles from './AppFrame.module.css';
import { useFreshStart } from './useFreshStart.ts';

export function AppFrame({ children }: { readonly children: ReactNode }) {
  useFreshStart();
  return (
    <div className={styles['frame']}>
      <NoticeArea>
        <MainMenu />
        <div className={styles['page']}>{children}</div>
      </NoticeArea>
    </div>
  );
}
