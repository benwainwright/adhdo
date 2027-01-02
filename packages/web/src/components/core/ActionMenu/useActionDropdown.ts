import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { takeFocus } from './take-focus.ts';

export function useActionDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => (isOpen ? takeFocus(panel) : undefined), [isOpen]);

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      return;
    }
    if (event.key !== 'Tab') {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    setIsOpen(false);
  };

  return { isOpen, setIsOpen, panel, onKeyDown };
}
