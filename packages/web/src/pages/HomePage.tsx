import {
  AccountBar,
  type AccountBarProperties,
} from '#src/components/features/accounts/AccountBar/AccountBar.tsx';
import {
  AccountList,
  type AccountListProperties,
} from '#src/components/features/accounts/AccountList/AccountList.tsx';
import { Welcome, type WelcomeProperties } from '#src/components/features/home/Welcome.tsx';

interface HomePageProperties {
  readonly heading: string;
  readonly welcome: WelcomeProperties;
  readonly person: AccountBarProperties;
  readonly accounts: AccountListProperties | undefined;
}

export function HomePage({ heading, welcome, person, accounts }: HomePageProperties) {
  return (
    <main>
      <AccountBar {...person} />
      <h1>{heading}</h1>
      <Welcome {...welcome} />
      {accounts && <AccountList {...accounts} />}
    </main>
  );
}
