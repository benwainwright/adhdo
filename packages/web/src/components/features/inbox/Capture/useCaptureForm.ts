import { useState } from 'react';
import type { CaptureStart } from './capture-start.ts';

const NOTHING: CaptureStart = { text: '', isAsked: false };

export function useCaptureForm(add: (text: string) => void, start = NOTHING) {
  const [text, setText] = useState(start.text);
  const [isOpen, setIsOpen] = useState(start.isAsked);
  const leave = () => {
    setIsOpen(false);
  };

  const submit = () => {
    const trimmed = text.trim();
    if (trimmed.length > 0) {
      add(trimmed);
      setText('');
      leave();
    }
    return Promise.resolve();
  };

  return {
    text,
    setText,
    isOpen,
    open: () => {
      setIsOpen(true);
    },
    leave,
    submit,
  };
}
