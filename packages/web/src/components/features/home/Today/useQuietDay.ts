import type { Availability } from '@starter/core';
import { useState } from 'react';

export function useQuietDay({ kind }: Availability, hasAnswered: boolean) {
  const [isShowing, setIsShowing] = useState(false);
  const isFull = kind === 'rest' || kind === 'busy';
  return {
    quiet: isFull && !isShowing && !hasAnswered ? kind : undefined,
    showAnyway: () => {
      setIsShowing(true);
    },
  };
}
