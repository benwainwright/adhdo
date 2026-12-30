import {
  AccountBar,
  type AccountBarProperties,
} from '#src/components/features/accounts/AccountBar/AccountBar.tsx';
import {
  AccountList,
  type AccountListProperties,
} from '#src/components/features/accounts/AccountList/AccountList.tsx';

interface SettingsPageProperties {
  readonly person: AccountBarProperties;
  readonly accounts: AccountListProperties | undefined;
}

export function SettingsPage({ person, accounts }: SettingsPageProperties) {
  return (
    <main>
      <h1>Settings</h1>
      <AccountBar {...person} />
      {accounts && <AccountList {...accounts} />}
    </main>
  );
}
