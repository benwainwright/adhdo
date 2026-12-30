import type { Account } from '@starter/core';
import { SettingsPage } from '#src/pages/SettingsPage.tsx';
import { useAccounts } from '#src/useAccounts.ts';

export interface SettingsRouteProperties {
  readonly user: Account;
  readonly hasFailedToSignOut: boolean;
  readonly signOut: () => Promise<void>;
}

export function SettingsRoute({ user, hasFailedToSignOut, signOut }: SettingsRouteProperties) {
  const isAdmin = user.role === 'admin';
  const { approve, ...accounts } = useAccounts(isAdmin);
  return (
    <SettingsPage
      person={{ email: user.email, hasFailedToSignOut, signOut: () => void signOut() }}
      accounts={isAdmin ? { ...accounts, approve: (account) => void approve(account) } : undefined}
    />
  );
}
