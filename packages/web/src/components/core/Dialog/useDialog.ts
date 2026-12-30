import { useLayoutEffect, useRef } from 'react';

export function useDialog(isOpen: boolean) {
  const dialog = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    if (isOpen) {
      dialog.current?.showModal();
    } else {
      dialog.current?.close();
    }
  }, [isOpen]);

  return dialog;
}
