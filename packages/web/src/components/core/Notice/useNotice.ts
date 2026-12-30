import { useEffect, useState } from 'react';

const TIME_TO_READ_MS = 8000;
const TIME_TO_UNDO_MS = 20_000;

interface NoticeOptions {
  readonly text: string;
  readonly canUndo: boolean;
}

export function useNotice({ text, canUndo }: NoticeOptions) {
  const [closed, setClosed] = useState('');
  if (text === '' && closed !== '') {
    setClosed('');
  }
  const isShown = text !== '' && text !== closed;

  useEffect(() => {
    if (!isShown) {
      return;
    }
    const timer = setTimeout(
      () => {
        setClosed(text);
      },
      canUndo ? TIME_TO_UNDO_MS : TIME_TO_READ_MS,
    );
    return () => {
      clearTimeout(timer);
    };
  }, [isShown, text, canUndo]);

  return {
    isShown,
    leave: () => {
      setClosed(text);
    },
  };
}
