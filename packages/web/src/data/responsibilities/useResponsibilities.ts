import { responsibilityList } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';

async function loadResponsibilities() {
  const response = await client.api.responsibilities.$get();
  return responsibilityList.parse(await response.json()).responsibilities;
}

export function useResponsibilities() {
  const responsibilities = useQuery({
    queryKey: ['responsibilities'],
    queryFn: loadResponsibilities,
  });
  return {
    state: toLoadable(responsibilities),
    retry: () => void responsibilities.refetch(),
  };
}
