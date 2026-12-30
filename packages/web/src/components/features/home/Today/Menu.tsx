import { LONGEST_MENU } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { SuggestionCard } from './SuggestionCard.tsx';
import { TooBig } from './TooBig.tsx';
import { useMenu, type MenuOptions } from './useMenu.ts';

const NAME = 'What might fit';

export function Menu(options: MenuOptions) {
  const { menu, today, tooBig, takeEasier, makeSkip } = useMenu(options);
  const { clock, actions } = options;
  return (
    <Part name={NAME}>
      {menu.length === 0 && <p>Nothing here fits right now, and that’s fine.</p>}
      {tooBig && (
        <Panel key={tooBig.id}>
          <TooBig task={tooBig} actions={actions} />
        </Panel>
      )}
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
          <Button look="quiet" label="Something easier" onPress={takeEasier} />
        </div>
      )}
    </Part>
  );
}
