import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { InboxList } from '#src/components/features/inbox/InboxList/InboxList.tsx';
import { BATHROOM, DENTIST } from '#stories/sample-data.ts';

const meta = {
  component: InboxList,
  args: {
    state: { kind: 'ready', data: [DENTIST, BATHROOM] },
    notice: { text: '' },
    sort: fn(() => Promise.resolve('saved' as const)),
    retry: fn(),
  },
} satisfies Meta<typeof InboxList>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const OnlyOne: Story = { args: { state: { kind: 'ready', data: [DENTIST] } } };
export const Empty: Story = { args: { state: { kind: 'ready', data: [] } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
