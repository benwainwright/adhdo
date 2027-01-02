import type { RefObject } from 'react';

const WITHOUT_SCROLLING = { preventScroll: true };

export function takeFocus(panel: RefObject<HTMLElement | null>) {
  const before = document.activeElement;
  let frame = 0;
  const giveToFirst = () => {
    const first = panel.current?.querySelector<HTMLElement>('[role="menuitem"]');
    first?.focus(WITHOUT_SCROLLING);
    if (!first || document.activeElement !== first) {
      frame = requestAnimationFrame(giveToFirst);
    }
  };
  giveToFirst();
  return () => {
    cancelAnimationFrame(frame);
    const isInside = panel.current?.contains(document.activeElement) ?? false;
    if (isInside && before instanceof HTMLElement) {
      before.focus(WITHOUT_SCROLLING);
    }
  };
}
