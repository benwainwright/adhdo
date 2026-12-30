import { LONGEST_MENU } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { SuggestionCard } from './SuggestionCard.tsx';
import styles from './Today.module.css';
import { TooBig } from './TooBig.tsx';
import { useMenu, type MenuOptions } from './useMenu.ts';

const NAME = 'What might fit';

export function Menu(options: MenuOptions) {
  const { menu, today, tooBig, takeEasier, makeSkip } = useMenu(options);
  const { clock, actions } = options;
  return (
    <section aria-label={NAME} className={styles['part']}>
      <h2>{NAME}</h2>
      {menu.length === 0 && <p>Nothing here fits right now, and that’s fine.</p>}
      {tooBig && <TooBig key={tooBig.id} task={tooBig} actions={actions} />}
      <ShortList name={NAME} items={menu} limit={LONGEST_MENU}>
        {(suggestion) => (
          <SuggestionCard
            suggestion={suggestion}
            clock={clock}
            today={today}
            actions={actions}
            skip={makeSkip(suggestion.id)}
          />
        )}
      </ShortList>
      {takeEasier && (
        <div>
          <Button label="Something easier" onPress={takeEasier} />
        </div>
      )}
    </section>
  );
}
