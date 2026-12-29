import { Button } from '#src/components/core/Button.tsx';
import { SignIn } from '#src/components/features/accounts/SignIn/SignIn.tsx';
import type { SignInActions } from '#src/components/features/accounts/SignIn/useSignIn.ts';

interface SignInPageProperties extends SignInActions {
  readonly kind: 'loading' | 'failed' | 'signedOut';
  readonly retry: () => void;
}

export function SignInPage({ kind, retry, ...actions }: SignInPageProperties) {
  return (
    <main>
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
