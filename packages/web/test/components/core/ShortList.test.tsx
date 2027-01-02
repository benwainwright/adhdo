import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'bun:test';
import { ShortList } from '#src/components/core/ShortList/ShortList.tsx';

const ITEMS = [{ id: 'Apples' }, { id: 'Pears' }, { id: 'Plums' }];

it.each([
  { limit: 0, label: 'Show 3' },
  { limit: 1, label: 'Show 2 more' },
])('says "$label" when it starts with $limit', async ({ limit, label }) => {
  render(
    <ShortList name="Fruit" items={ITEMS} limit={limit}>
      {({ id }) => id}
    </ShortList>,
  );
  expect(screen.queryAllByRole('listitem')).toHaveLength(limit);
  await userEvent.click(screen.getByRole('button', { name: `${label}: Fruit` }));
  expect(screen.getAllByRole('listitem')).toHaveLength(ITEMS.length);
  expect(screen.queryByRole('button')).toBeNull();
});
