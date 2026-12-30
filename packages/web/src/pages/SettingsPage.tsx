import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import {
  AccountBar,
  type AccountBarProperties,
} from '#src/components/features/accounts/AccountBar/AccountBar.tsx';
import {
  AccountList,
  type AccountListProperties,
} from '#src/components/features/accounts/AccountList/AccountList.tsx';
import {
  DeviceReminders,
  type DeviceRemindersProperties,
} from '#src/components/features/settings/DeviceReminders/DeviceReminders.tsx';
import {
  PreferencesForm,
  type PreferencesFormProperties,
} from '#src/components/features/settings/PreferencesForm/PreferencesForm.tsx';
import {
  ReminderBreak,
  type ReminderBreakProperties,
} from '#src/components/features/settings/ReminderBreak.tsx';
import styles from './SettingsPage.module.css';

interface SettingsPageProperties {
  readonly person: AccountBarProperties;
  readonly reminders: DeviceRemindersProperties;
  readonly preferences: Loadable<{
    readonly rest: ReminderBreakProperties;
    readonly form: PreferencesFormProperties;
  }>;
  readonly retry: () => void;
  readonly accounts: AccountListProperties | undefined;
}

export function SettingsPage({
  person,
  reminders,
  preferences,
  retry,
  accounts,
}: SettingsPageProperties) {
  return (
    <main>
      <h1>Settings</h1>
      <AccountBar {...person} />
      <DeviceReminders {...reminders} />
      {preferences.kind === 'ready' ? (
        <>
          <ReminderBreak {...preferences.data.rest} />
          <PreferencesForm {...preferences.data.form} />
        </>
      ) : (
        <div className={styles['waiting']}>
          <LoadStatus kind={preferences.kind} what="your preferences" retry={retry} />
        </div>
      )}
      {accounts && <AccountList {...accounts} />}
    </main>
  );
}
