import type { KeyAccess } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import styles from './AccessKeys.module.css';
import { describeUse } from './describe-key.ts';

export interface NewSecret {
  readonly secret: string;
  readonly access: KeyAccess;
}

export interface CreatedKeyProperties {
  readonly created: NewSecret;
  readonly origin: string;
  readonly copy: (secret: string) => void;
  readonly close: () => void;
}

export function CreatedKey({ created, origin, copy, close }: CreatedKeyProperties) {
  const actions = [
    {
      label: 'Copy the key',
      isMain: true,
      onPress: () => {
        copy(created.secret);
      },
    },
    { label: 'I’ve kept it', onPress: close },
  ];
  return (
    <section aria-label="Your new key" className={styles['created']}>
      <p>Copy this key now. It won’t be shown again, and anyone who has it can use it.</p>
      <code className={styles['secret']}>{created.secret}</code>
      <p>{describeUse(created.access, origin)}</p>
      <ButtonRow name="Your new key" actions={actions} />
    </section>
  );
}
