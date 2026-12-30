import type { AccessKey } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import styles from './AccessKeys.module.css';
import { CreatedKey, type CreatedKeyProperties, type NewSecret } from './CreatedKey.tsx';
import { describeKey } from './describe-key.ts';
import { KeyForm } from './KeyForm.tsx';
import type { KeyDetails } from './useKeyForm.ts';

interface KeyListProperties {
  readonly keys: readonly AccessKey[];
  readonly remove: (key: AccessKey) => void;
}

function KeyList({ keys, remove }: KeyListProperties) {
  return (
    <ul aria-label="Your keys" className={styles['keys']}>
      {keys.map((key) => (
        <li key={key.id} className={styles['key']}>
          <div className={styles['about']}>
            <strong>{key.name}</strong>
            <p>{describeKey(key)}</p>
          </div>
          <Button
            label="Remove"
            description={`Remove the key for ${key.name}`}
            onPress={() => {
              remove(key);
            }}
          />
        </li>
      ))}
    </ul>
  );
}

export interface AccessKeysProperties
  extends Pick<KeyListProperties, 'remove'>, Omit<CreatedKeyProperties, 'created'> {
  readonly state: Loadable<readonly AccessKey[]>;
  readonly created: NewSecret | undefined;
  readonly notice: NoticeProperties;
  readonly create: (details: KeyDetails) => Promise<unknown>;
  readonly retry: () => void;
}

export function AccessKeys(properties: AccessKeysProperties) {
  const { state, created, notice, create, remove, retry, ...actions } = properties;
  return (
    <Part name="Keys for other apps">
      <p>A key lets a phone shortcut add to your inbox, or an assistant help with your tasks.</p>
      {created ? <CreatedKey {...actions} created={created} /> : <KeyForm create={create} />}
      <Notice {...notice} />
      {state.kind === 'ready' ? (
        <KeyList keys={state.data} remove={remove} />
      ) : (
        <LoadStatus kind={state.kind} what="your keys" retry={retry} />
      )}
    </Part>
  );
}
