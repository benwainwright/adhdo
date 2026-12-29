import type { Account } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import styles from './AccountList.module.css';
import { AccountRow } from './AccountRow.tsx';

export type AccountsState =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'ready'; accounts: readonly Account[] };

export interface AccountListProperties {
  readonly state: AccountsState;
  readonly notice: string;
  readonly retry: () => void;
  readonly approve: (account: Account) => void;
}

function AccountRows({ state, retry, approve }: Omit<AccountListProperties, 'notice'>) {
  if (state.kind === 'failed') {
    return (
      <>
        <p role="alert">Couldn’t load the accounts.</p>
        <Button label="Try again" description="Try again to load the accounts" onPress={retry} />
      </>
    );
  }
  return state.kind === 'loading' ? (
    <p role="status">Loading accounts…</p>
  ) : (
    <ul className={styles['accounts']}>
      {state.accounts.map((account) => (
        <AccountRow key={account.id} account={account} approve={approve} />
      ))}
    </ul>
  );
}

export function AccountList({ notice, ...properties }: AccountListProperties) {
  return (
    <section aria-labelledby="accounts-heading">
      <h2 id="accounts-heading">Accounts</h2>
      <p role="status" className={styles['notice']}>
        {notice}
      </p>
      <AccountRows {...properties} />
    </section>
  );
}
