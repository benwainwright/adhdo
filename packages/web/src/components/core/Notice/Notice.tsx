import { X } from 'lucide-react';
import { createPortal } from 'react-dom';
import { Button } from '#src/components/core/Button.tsx';
import { useNoticePlace } from '#src/components/core/NoticeArea/notice-place.ts';
import styles from './Notice.module.css';
import { useNotice } from './useNotice.ts';

export interface NoticeProperties {
  readonly text: string;
  readonly undo?: (() => void) | undefined;
}

export function Notice({ text, undo }: NoticeProperties) {
  const place = useNoticePlace();
  const { isShown, leave } = useNotice({ text, canUndo: undo !== undefined });
  const notice = (
    <div className={isShown ? styles['shown'] : styles['notice']}>
      <span role="status" className={styles['text']}>
        {isShown && text}
      </span>
      {isShown && undo && <Button look="bare" label="Undo" onPress={undo} />}
      {isShown && <Button look="bare" icon={X} hidesLabel="always" label="Close" onPress={leave} />}
    </div>
  );
  return place ? createPortal(notice, place) : notice;
}
