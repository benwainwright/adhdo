import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import {
  AccountBar,
  type AccountBarProperties,
} from '#src/components/features/accounts/AccountBar/AccountBar.tsx';
import {
  AccountList,
  type AccountListProperties,
} from '#src/components/features/accounts/AccountList/AccountList.tsx';
import {
  AccessKeys,
  type AccessKeysProperties,
} from '#src/components/features/settings/AccessKeys/AccessKeys.tsx';
import {
  CalendarConnection,
  type CalendarConnectionProperties,
} from '#src/components/features/settings/CalendarConnection/CalendarConnection.tsx';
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
  readonly calendar: CalendarConnectionProperties;
  readonly preferences: Loadable<{
    readonly rest: ReminderBreakProperties;
    readonly form: PreferencesFormProperties;
  }>;
  readonly retry: () => void;
  readonly keys: AccessKeysProperties;
  readonly accounts: AccountListProperties | undefined;
}

export function SettingsPage(properties: SettingsPageProperties) {
  const { person, reminders, calendar, preferences, retry, keys, accounts } = properties;
  return (
    <main>
      <PageHeader title="Settings" />
      <Panel>
        <AccountBar {...person} />
      </Panel>
      <DeviceReminders {...reminders} />
      <CalendarConnection {...calendar} />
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
      <AccessKeys {...keys} />
      {accounts && <AccountList {...accounts} />}
    </main>
  );
}
