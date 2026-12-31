import { useState } from 'react';

export function useConfirm(onConfirm: () => void) {
  const [isAsking, setIsAsking] = useState(false);
  const leave = () => {
    setIsAsking(false);
  };
  return {
    isAsking,
    leave,
    open: () => {
      setIsAsking(true);
    },
    finish: () => {
      leave();
      onConfirm();
    },
  };
}
