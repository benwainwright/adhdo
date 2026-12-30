import { Button } from '#src/components/core/Button.tsx';
import styles from './AccountBar.module.css';

export interface AccountBarProperties {
  readonly email: string;
  readonly hasFailedToSignOut: boolean;
  readonly signOut: () => void;
}

export function AccountBar({ email, hasFailedToSignOut, signOut }: AccountBarProperties) {
  return (
    <div className={styles['bar']}>
      <span role="status" className={styles['person']}>
        {hasFailedToSignOut ? 'Couldn’t sign out. Try again.' : email}
      </span>
      <Button look="quiet" label="Sign out" onPress={signOut} />
    </div>
  );
}
