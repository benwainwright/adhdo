import type { Account } from '@starter/core';
import { HomePage } from './pages/HomePage.tsx';
import { useAccounts } from './useAccounts.ts';
import { useGreeting } from './useGreeting.ts';
import { useInbox } from './useInbox.ts';
import { useSettings } from './useSettings.ts';

interface SignedInAppProperties {
  readonly user: Account;
  readonly hasFailedToSignOut: boolean;
  readonly signOut: () => Promise<void>;
}

export function SignedInApp({ user, hasFailedToSignOut, signOut }: SignedInAppProperties) {
  const isAdmin = user.role === 'admin';
  const welcome = useGreeting();
  const settings = useSettings();
  const { approve, ...accounts } = useAccounts(isAdmin);
  const { add, saveAgain, ...inbox } = useInbox();
  return (
    <HomePage
      heading={settings?.heading ?? '…'}
      welcome={welcome}
      inbox={{
        ...inbox,
        add: (text) => void add(text),
        saveAgain: (item) => void saveAgain(item),
      }}
      person={{ email: user.email, hasFailedToSignOut, signOut: () => void signOut() }}
      accounts={isAdmin ? { ...accounts, approve: (account) => void approve(account) } : undefined}
    />
  );
}
