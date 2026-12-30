import { DEFAULT_TIME_ZONE, type Clock } from '@starter/core';
import { useEffect, useState } from 'react';

const readClock = (): Clock => ({ now: new Date(), timeZone: DEFAULT_TIME_ZONE });

export function useClock() {
  const [clock, setClock] = useState(readClock);
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') {
        setClock(readClock());
      }
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);
  return clock;
}
