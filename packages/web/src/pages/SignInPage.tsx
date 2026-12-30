import { Button } from '#src/components/core/Button.tsx';
import { SignIn } from '#src/components/features/accounts/SignIn/SignIn.tsx';
import type { SignInActions } from '#src/components/features/accounts/SignIn/useSignIn.ts';
import styles from './SignInPage.module.css';

interface SignInPageProperties extends SignInActions {
  readonly kind: 'loading' | 'failed' | 'signedOut';
  readonly retry: () => void;
}

export function SignInPage({ kind, retry, ...actions }: SignInPageProperties) {
  return (
    <main className={styles['page']}>
      <p className={styles['brand']}>
        <img src="/icons/icon.svg" alt="" width={40} height={40} />
        ADHDo
      </p>
      {kind === 'loading' && <p role="status">Loading…</p>}
      {kind === 'failed' && (
        <>
          <p role="alert">Couldn’t check whether you’re signed in.</p>
          <Button label="Try again" onPress={retry} />
        </>
      )}
      {kind === 'signedOut' && <SignIn {...actions} />}
    </main>
  );
}
