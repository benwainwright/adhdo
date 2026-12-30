import { findLocalDate } from '@starter/core';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Card } from '#src/components/core/Card/Card.tsx';
import { Meta } from '#src/components/core/Meta/Meta.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';
import { describeStuck } from './describe-stuck.ts';
import type { SecondLookActions } from './second-look-actions.ts';
import { StuckChoices } from './StuckChoices.tsx';
import { useSecondLook, type SecondLookOptions } from './useSecondLook.ts';

const NAME = 'Worth a second look';

interface SecondLookProperties extends SecondLookOptions {
  readonly actions: SecondLookActions;
}

export function SecondLook({ actions, ...options }: SecondLookProperties) {
  const { items, hasMore, showMore } = useSecondLook(options);
  const { now, timeZone } = options.clock;
  const today = findLocalDate(now, timeZone);
  const more = [{ label: 'Look at another', onPress: showMore }];
  return !hasMore && items.length === 0 ? null : (
    <Part name={NAME}>
      {hasMore && <ButtonRow name="If you’d like to" actions={more} />}
      <ShortList name={NAME} items={items} limit={options.most}>
        {(item) => (
          <Card
            name={item.title}
            below={<StuckChoices item={item} today={today} actions={actions} />}
          >
            <h3>{item.title}</h3>
            <Meta items={[describeStuck(item)]} />
          </Card>
        )}
      </ShortList>
    </Part>
  );
}
