import type { Loadable } from '#src/components/core/LoadStatus.tsx';
import type { Outcome } from '#src/data/useCommands.ts';

export const listLoaded = <Item>(state: Loadable<readonly Item[]>): readonly Item[] =>
  state.kind === 'ready' ? state.data : [];

export const saveIfFound = async <Item>(
  found: Item | undefined,
  save: (item: Item) => Promise<Outcome>,
): Promise<Outcome> => (found === undefined ? 'failed' : save(found));

interface Titled {
  readonly id: string;
  readonly title: string;
}

interface Wanted {
  readonly id: string | undefined;
  readonly typedTitle: string;
}

export function findStart<Item extends Titled>(
  state: Loadable<readonly Item[]>,
  { id, typedTitle }: Wanted,
) {
  if (state.kind !== 'ready') {
    return { found: undefined, start: state };
  }
  const found = state.data.find((item) => item.id === id);
  const data = found && { ...found, title: typedTitle === '' ? found.title : typedTitle };
  return { found, start: { kind: 'ready' as const, data } };
}
