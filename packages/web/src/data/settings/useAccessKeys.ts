import { accessKeyList, createdAccessKey, type AccessKey } from '@starter/core';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import type { NewSecret } from '#src/components/features/settings/AccessKeys/CreatedKey.tsx';
import type { KeyDetails } from '#src/components/features/settings/AccessKeys/useKeyForm.ts';
import { client } from '#src/data/client.ts';
import { toLoadable } from '#src/data/toLoadable.ts';
import { useCommands, type Run } from '#src/data/useCommands.ts';

async function loadKeys() {
  const response = await client.api['access-keys'].$get();
  return accessKeyList.parse(await response.json()).keys;
}

async function sendToClipboard(secret: string) {
  await navigator.clipboard.writeText(secret);
  return { ok: true };
}

const createKeyActions = (run: Run) => ({
  copy: (secret: string) =>
    void run({
      send: () => sendToClipboard(secret),
      done: 'Copied.',
      failed: 'Couldn’t copy it. Select the key and copy it yourself.',
    }),
  remove: ({ id, name }: AccessKey) =>
    void run({
      send: () => client.api['access-keys'][':id'].$delete({ param: { id } }),
      expect: (cache) => {
        cache.setQueryData<readonly AccessKey[]>(['access-keys'], (keys) =>
          keys?.filter((key) => key.id !== id),
        );
      },
      done: `Removed the key for ${name}. It no longer works.`,
    }),
});

export function useAccessKeys() {
  const query = useQuery({ queryKey: ['access-keys'], queryFn: loadKeys });
  const { notice, run } = useCommands();
  const [created, setCreated] = useState<NewSecret>();

  const sendNewKey = async (details: KeyDetails, id: string) => {
    const json = { ...details, id };
    const response = await client.api['access-keys'].$post({ json });
    if (response.ok) {
      const { secret } = createdAccessKey.parse(await response.json());
      setCreated({ secret, access: details.access });
    }
    return response;
  };

  return {
    ...createKeyActions(run),
    state: toLoadable(query),
    created,
    origin: location.origin,
    notice,
    retry: () => void query.refetch(),
    close: () => {
      setCreated(undefined);
    },
    create: (details: KeyDetails) =>
      run({ send: (findId) => sendNewKey(details, findId(details)), done: 'Key created.' }),
  };
}
