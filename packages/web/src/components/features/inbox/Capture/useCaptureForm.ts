import { useState } from 'react';

export function useCaptureForm(add: (text: string) => void, start = '') {
  const [text, setText] = useState(start);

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
