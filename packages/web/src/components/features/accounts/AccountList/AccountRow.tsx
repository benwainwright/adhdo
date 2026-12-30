import type { Account } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import styles from './AccountList.module.css';

interface AccountRowProperties {
  readonly account: Account;
  readonly approve: (account: Account) => void;
}

export function AccountRow({ account, approve }: AccountRowProperties) {
  return (
    <li className={styles['account']}>
      <span className={styles['email']}>{account.email}</span>
      {account.status === 'active' ? (
        <span className={styles['active']}>Active</span>
      ) : (
        <Button
          label="Approve"
          description={`Approve ${account.email}`}
          onPress={() => {
            approve(account);
          }}
        />
      )}
    </li>
  );
}
