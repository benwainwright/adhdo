import { useSession } from '#src/data/accounts/useSession.ts';
import { SignInPage } from '#src/pages/SignInPage.tsx';
import { PrivateCache } from './PrivateCache.tsx';
import { SignedInApp } from './SignedInApp.tsx';
import { Theme } from './Theme.tsx';

export function App() {
  const { state, hasFailedToSignOut, signOut, ...actions } = useSession();
  return (
    <Theme>
      {state.kind === 'signedIn' ? (
        <PrivateCache key={state.user.id}>
          <SignedInApp
            user={state.user}
            hasFailedToSignOut={hasFailedToSignOut}
            signOut={signOut}
          />
        </PrivateCache>
      ) : (
        <SignInPage kind={state.kind} {...actions} />
      )}
    </Theme>
  );
}
