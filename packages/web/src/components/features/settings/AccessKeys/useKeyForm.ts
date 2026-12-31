import { keyAccess, type NewAccessKey } from '@starter/core';
import { useDetailsForm } from '#src/hooks/useDetailsForm.ts';

export type KeyDetails = Omit<NewAccessKey, 'id'>;

const START = { name: '', access: 'capture' };

const parseKey = ({ name, access }: typeof START): KeyDetails | undefined => {
  const chosen = keyAccess.safeParse(access);
  const trimmed = name.trim();
  return trimmed !== '' && chosen.success ? { name: trimmed, access: chosen.data } : undefined;
};

export function useKeyForm(create: (details: KeyDetails) => Promise<unknown>) {
  const form = useDetailsForm({
    start: () => START,
    parse: parseKey,
    explain: () => 'Give the key a name, so you know which one to remove later.',
    save: async (details: KeyDetails) => {
      await create(details);
      form.setValue(START);
    },
  });
  return form;
}
