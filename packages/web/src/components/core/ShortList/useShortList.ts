import { useState } from 'react';

export function useShortList<Item>(items: readonly Item[], limit: number) {
  const [isWhole, setIsWhole] = useState(false);
  return {
    shown: isWhole ? items : items.slice(0, limit),
    hiddenCount: isWhole ? 0 : Math.max(items.length - limit, 0),
    showAll: () => {
      setIsWhole(true);
    },
  };
}
