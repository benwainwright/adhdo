import { useState } from 'react';

const isSame = (first: readonly string[], second: readonly string[]) =>
  first.join(' ') === second.join(' ');

export function useMenuSession() {
  const [shown, setShown] = useState<readonly string[]>([]);
  const [rejected, setRejected] = useState<readonly string[]>([]);
  return {
    shown,
    rejected,
    remember: (ids: readonly string[]) => {
      setShown((current) => (isSame(current, ids) ? current : ids));
    },
    reject: (id: string) => {
      setRejected((current) => [...current, id]);
    },
  };
}

export type MenuSession = ReturnType<typeof useMenuSession>;
