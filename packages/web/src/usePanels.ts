import { useState } from 'react';

export function usePanels<Panel extends string>() {
  const [panel, setPanel] = useState<Panel | 'none'>('none');
  return {
    panel,
    leave: () => {
      setPanel('none');
    },
    switchTo: (next: Panel) => () => {
      setPanel((current) => (current === next ? 'none' : next));
    },
  };
}
