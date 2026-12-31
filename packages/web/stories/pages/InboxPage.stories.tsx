import type { InboxItem } from '@starter/core';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import type { Loadable } from '#src/components/core/LoadStatus.tsx';
import { InboxPage } from '#src/pages/InboxPage.tsx';
import { BATHROOM, DENTIST } from '#stories/sample-data.ts';

type State = Loadable<readonly InboxItem[]>;

const describePage = (inbox: State, notes: State) => ({
  inbox: {
    state: inbox,
    notice: { text: '' },
    sort: fn(() => Promise.resolve('saved' as const)),
    retry: fn(),
  },
  notes: { state: notes, sort: fn(), retry: fn() },
});

const meta = {
  component: InboxPage,
  args: describePage({ kind: 'ready', data: [DENTIST] }, { kind: 'ready', data: [BATHROOM] }),
} satisfies Meta<typeof InboxPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Empty: Story = {
  args: describePage({ kind: 'ready', data: [] }, { kind: 'ready', data: [] }),
};
export const Loading: Story = { args: describePage({ kind: 'loading' }, { kind: 'loading' }) };
export const Failed: Story = { args: describePage({ kind: 'failed' }, { kind: 'failed' }) };
