import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

const isOutside = (target: EventTarget | null, element: HTMLElement | null) =>
  target instanceof Node && element?.contains(target) !== true;

export function useMoreMenu(paths: readonly string[]) {
  const [isOpen, setIsOpen] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  const switchTo = (shouldOpen: boolean) => () => {
    setIsOpen(shouldOpen);
  };

  useEffect(() => {
    const onKeyDown = ({ key }: KeyboardEvent) => {
      setIsOpen((current) => current && key !== 'Escape');
    };
    const onPointerDown = ({ target }: PointerEvent) => {
      setIsOpen((current) => current && !isOutside(target, menu.current));
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, []);

  const hasCurrent = paths.some((path) => `${pathname}/`.startsWith(`${path}/`));
  return { menu, isOpen, hasCurrent, toggle: switchTo(!isOpen), leave: switchTo(false) };
}
