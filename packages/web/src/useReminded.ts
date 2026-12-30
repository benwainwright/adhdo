import { useSearchParams } from 'react-router';

const SUGGESTED = 'suggest';

export function useReminded() {
  const [search, setSearch] = useSearchParams();
  return {
    id: search.get(SUGGESTED),
    close: () => {
      setSearch({}, { replace: true });
    },
  };
}

export type Reminded = ReturnType<typeof useReminded>;
