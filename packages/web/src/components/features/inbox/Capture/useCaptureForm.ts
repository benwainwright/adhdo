import { useState } from 'react';

export function useCaptureForm(add: (text: string) => void) {
  const [text, setText] = useState('');

  const submit = () => {
    const trimmed = text.trim();
    if (trimmed.length === 0) {
      return;
    }
    add(trimmed);
    setText('');
  };

  return { text, setText, submit };
}
