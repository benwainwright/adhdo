import { Button } from '#src/components/core/Button.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { CredentialFields } from './CredentialFields.tsx';
import styles from './SignIn.module.css';
import { useSignIn, type SignInActions } from './useSignIn.ts';

export function SignIn(actions: SignInActions) {
  const form = useSignIn(actions);
  return (
    <>
      <Panel>
        <h1 className={styles['title']}>{form.text.title}</h1>
        <form
          className={styles['form']}
          onSubmit={(event) => {
            event.preventDefault();
            void form.submit();
          }}
        >
          <CredentialFields form={form} />
          <Button isMain submits label={form.text.title} isBusy={form.isBusy} />
        </form>
        <Button look="bare" label={form.text.switchLabel} onPress={form.switchMode} />
      </Panel>
      <p role="status" className={styles['notice']}>
        {form.notice}
      </p>
    </>
  );
}
