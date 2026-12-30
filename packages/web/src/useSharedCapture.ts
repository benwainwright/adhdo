import { hasText, LONGEST_CAPTURE } from '@starter/core';
import { useEffect } from 'react';
import { useSearchParams } from 'react-router';

const SHARED = ['title', 'text', 'url'];
const ASKED = 'capture';

function readShared(search: URLSearchParams) {
  const parts = SHARED.map((name) => search.get(name)?.trim()).filter((part) => hasText(part));
  const distinct = parts.filter((part, index) =>
    parts.every(
      (other, at) => at === index || !other.includes(part) || (other === part && index < at),
    ),
  );
  return {
    text: distinct.join(' ').slice(0, LONGEST_CAPTURE),
    isAsked: parts.length > 0 || search.has(ASKED),
  };
}

export function useSharedCapture() {
  const [search, setSearch] = useSearchParams();
  const start = readShared(search);
  const { isAsked } = start;
  useEffect(() => {
    if (isAsked) {
      setSearch({}, { replace: true });
    }
  }, [isAsked, setSearch]);
  return start;
}
