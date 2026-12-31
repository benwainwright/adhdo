import { account, accountList, type Account } from '@starter/core';
import { useEffect, useState } from 'react';
import type { AccountsState } from '#src/components/features/accounts/AccountList/AccountList.tsx';
import { client } from '#src/data/client.ts';

async function loadAccounts(): Promise<AccountsState> {
  const response = await client.api.accounts.$get();
  return { kind: 'ready', ...accountList.parse(await response.json()) };
}

async function sendApproval(id: string) {
  const response = await client.api.accounts[':id'].approval.$post({ param: { id } });
  account.parse(await response.json());
}

const withApprovals = (state: AccountsState, approved: readonly string[]): AccountsState =>
  state.kind === 'ready'
    ? {
        kind: 'ready',
        accounts: state.accounts.map((item) =>
          approved.includes(item.id) ? { ...item, status: 'active' } : item,
        ),
      }
    : state;

export function useAccounts(isAdmin: boolean) {
  const [state, setState] = useState<AccountsState>({ kind: 'loading' });
  const [approved, setApproved] = useState<readonly string[]>([]);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    if (isAdmin && state.kind === 'loading') {
      void loadAccounts()
        .then(setState)
        .catch(() => {
          setState({ kind: 'failed' });
        });
    }
  }, [isAdmin, state]);

  const approve = async ({ id, email }: Account) => {
    setApproved((current) => [...current, id]);
    setNotice(`${email} can now sign in.`);
    try {
      await sendApproval(id);
    } catch {
      setApproved((current) => current.filter((other) => other !== id));
      setNotice(`Couldn’t approve ${email}. Try again.`);
    }
  };

  const retry = () => {
    setState({ kind: 'loading' });
  };

  return { state: withApprovals(state, approved), notice, retry, approve };
}
