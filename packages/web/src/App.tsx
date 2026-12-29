import { SignInPage } from './pages/SignInPage.tsx';
import { SignedInApp } from './SignedInApp.tsx';
import { useSession } from './useSession.ts';

export function App() {
  const { state, hasFailedToSignOut, signOut, ...actions } = useSession();
  return state.kind === 'signedIn' ? (
    <SignedInApp user={state.user} hasFailedToSignOut={hasFailedToSignOut} signOut={signOut} />
  ) : (
    <SignInPage kind={state.kind} {...actions} />
  );
}
