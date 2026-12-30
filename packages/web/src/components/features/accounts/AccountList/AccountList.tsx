import type { Account } from '@starter/core';
import { LoadStatus } from '#src/components/core/LoadStatus.tsx';
import { Notice } from '#src/components/core/Notice/Notice.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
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

export function AccountList({ state, notice, retry, approve }: AccountListProperties) {
  return (
    <Part name="Accounts">
      <Notice text={notice} />
      {state.kind === 'ready' ? (
        <Panel>
          <ul className={styles['accounts']}>
            {state.accounts.map((account) => (
              <AccountRow key={account.id} account={account} approve={approve} />
            ))}
          </ul>
        </Panel>
      ) : (
        <LoadStatus kind={state.kind} what="the accounts" retry={retry} />
      )}
    </Part>
  );
}
