import type { InboxItem } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { CapturedRow, type CapturedItem } from './CapturedRow.tsx';
import { CaptureForm } from './CaptureForm.tsx';
import styles from './Inbox.module.css';

export type InboxState =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'ready'; items: readonly InboxItem[] };

export interface InboxProperties {
  readonly state: InboxState;
  readonly captured: readonly CapturedItem[];
  readonly notice: string;
  readonly retry: () => void;
  readonly add: (text: string) => void;
  readonly saveAgain: (item: CapturedItem) => void;
}

function InboxStatus({ state, captured, retry }: InboxProperties) {
  if (state.kind === 'failed') {
    return (
      <>
        <p role="alert">Couldn’t load your inbox.</p>
        <Button label="Try again" description="Try again to load your inbox" onPress={retry} />
      </>
    );
  }
  if (state.kind === 'loading') {
    return <p role="status">Loading your inbox…</p>;
  }
  return state.items.length + captured.length === 0 ? (
    <p>Nothing here. Add anything you don’t want to forget.</p>
  ) : undefined;
}

export function Inbox(properties: InboxProperties) {
  const { state, captured, notice, add, saveAgain } = properties;
  const items = state.kind === 'ready' ? state.items : [];
  return (
    <section aria-labelledby="inbox-heading">
      <h2 id="inbox-heading">Inbox</h2>
      <CaptureForm add={add} />
      <p role="status" className={styles['notice']}>
        {notice}
      </p>
      <ul className={styles['items']}>
        {captured.map((item) => (
          <CapturedRow key={item.id} item={item} saveAgain={saveAgain} />
        ))}
        {items.map(({ id, text }) => (
          <li key={id} className={styles['item']}>
            <span className={styles['text']}>{text}</span>
          </li>
        ))}
      </ul>
      <InboxStatus {...properties} />
    </section>
  );
}
