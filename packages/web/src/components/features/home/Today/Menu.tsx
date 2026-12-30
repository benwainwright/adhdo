import { LONGEST_MENU } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { SecondLook } from '#src/components/domain/tasks/SecondLook/SecondLook.tsx';
import { SuggestionCard } from './SuggestionCard.tsx';
import { TooBig } from './TooBig.tsx';
import { useMenu, type MenuOptions } from './useMenu.ts';

const NAME = 'What might fit';

type MenuState = ReturnType<typeof useMenu>;

function OtherSuggestions({ showMore, takeEasier }: Pick<MenuState, 'showMore' | 'takeEasier'>) {
  const choices = [
    ...(showMore ? [{ label: 'Suggest more', onPress: showMore }] : []),
    ...(takeEasier ? [{ label: 'Something easier', onPress: takeEasier }] : []),
  ];
  return (
    choices.length > 0 && <ButtonRow look="quiet" name="Other suggestions" actions={choices} />
  );
}

export function Menu(options: MenuOptions) {
  const { menu, today, isOutOfIdeas, isAllDone, tooBig, ...choices } = useMenu(options);
  const { data, clock, actions } = options;
  const { id: remindedId } = options.reminded;
  const suggested = [...(remindedId === null ? [] : [remindedId]), ...menu.map(({ id }) => id)];
  return (
    <>
      <Part name={NAME}>
        {isOutOfIdeas && <p>Nothing here fits right now, and that’s fine.</p>}
        {isAllDone && <p>That’s all of these done. Stop here, or ask for more.</p>}
        {tooBig && (
          <Panel key={tooBig.id}>
            <TooBig task={tooBig} actions={actions} />
          </Panel>
        )}
        <ShortList name={NAME} items={menu} limit={LONGEST_MENU}>
          {(suggestion) => (
            <SuggestionCard
              {...{ suggestion, clock, today, actions }}
              skip={choices.makeSkip(suggestion.id)}
              keepPlace={choices.makeHold(suggestion)}
            />
          )}
        </ShortList>
        <OtherSuggestions showMore={choices.showMore} takeEasier={choices.takeEasier} />
      </Part>
      <SecondLook {...{ data, clock, actions }} most={1} except={suggested} />
    </>
  );
}
