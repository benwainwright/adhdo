import type { ReactNode } from 'react';
import { Button } from '#src/components/core/Button.tsx';
import styles from './ShortList.module.css';
import { useShortList } from './useShortList.ts';

interface ShortListProperties<Item> {
  readonly name: string;
  readonly items: readonly Item[];
  readonly limit: number;
  readonly children: (item: Item) => ReactNode;
}

export function ShortList<Item extends { readonly id: string }>({
  name,
  items,
  limit,
  children,
}: ShortListProperties<Item>) {
  const { shown, hiddenCount, showAll } = useShortList(items, limit);
  const label = `Show ${String(hiddenCount)}${shown.length === 0 ? '' : ' more'}`;
  return (
    <>
      <ul className={styles['items']} aria-label={name}>
        {shown.map((item) => (
          <li key={item.id}>{children(item)}</li>
        ))}
      </ul>
      {hiddenCount > 0 && (
        <div className={styles['more']}>
          <Button look="quiet" label={label} description={`${label}: ${name}`} onPress={showAll} />
        </div>
      )}
    </>
  );
}
