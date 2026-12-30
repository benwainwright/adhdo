import {
  AccountBar,
  type AccountBarProperties,
} from '#src/components/features/accounts/AccountBar/AccountBar.tsx';
import {
  AccountList,
  type AccountListProperties,
} from '#src/components/features/accounts/AccountList/AccountList.tsx';
import { Welcome, type WelcomeProperties } from '#src/components/features/home/Welcome.tsx';
import { Inbox, type InboxProperties } from '#src/components/features/inbox/Inbox/Inbox.tsx';

interface HomePageProperties {
  readonly heading: string;
  readonly inbox: InboxProperties;
  readonly welcome: WelcomeProperties;
  readonly person: AccountBarProperties;
  readonly accounts: AccountListProperties | undefined;
}

export function HomePage({ heading, inbox, welcome, person, accounts }: HomePageProperties) {
  return (
    <main>
      <AccountBar {...person} />
      <h1>{heading}</h1>
      <Welcome {...welcome} />
      <Inbox {...inbox} />
      {accounts && <AccountList {...accounts} />}
    </main>
  );
}
