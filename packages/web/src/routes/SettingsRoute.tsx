import type { Account } from '@starter/core';
import { useAccounts } from '#src/data/accounts/useAccounts.ts';
import { useCalendarSettings } from '#src/data/calendar/useCalendarSettings.ts';
import { useAccessKeys } from '#src/data/settings/useAccessKeys.ts';
import { useDeviceReminders } from '#src/data/settings/useDeviceReminders.ts';
import { usePreferenceSettings } from '#src/data/settings/usePreferenceSettings.ts';
import { SettingsPage } from '#src/pages/SettingsPage.tsx';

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
