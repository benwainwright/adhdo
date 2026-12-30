import type { Account } from '@starter/core';
import { SettingsPage } from '#src/pages/SettingsPage.tsx';
import { useAccessKeys } from '#src/useAccessKeys.ts';
import { useAccounts } from '#src/useAccounts.ts';
import { useCalendarSettings } from '#src/useCalendarSettings.ts';
import { useDeviceReminders } from '#src/useDeviceReminders.ts';
import { usePreferenceSettings } from '#src/usePreferenceSettings.ts';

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
      {...usePreferenceSettings()}
      person={{ email: user.email, hasFailedToSignOut, signOut: () => void signOut() }}
      reminders={useDeviceReminders()}
      keys={useAccessKeys()}
      calendar={useCalendarSettings()}
      accounts={isAdmin ? { ...accounts, approve: (account) => void approve(account) } : undefined}
    />
  );
}
