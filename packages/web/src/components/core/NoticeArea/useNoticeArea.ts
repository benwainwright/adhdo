import { useState } from 'react';

export function useNoticeArea() {
  const [place, setPlace] = useState<HTMLElement | null>(null);
  return { place, setPlace };
}
