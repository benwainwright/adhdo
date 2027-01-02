import { useEffect, useRef } from 'react';

export function useFirstField(isOpened: boolean) {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (isOpened) {
      form.current?.querySelector<HTMLElement>('input, textarea, select')?.focus();
    }
  }, [isOpened]);
  return form;
}
