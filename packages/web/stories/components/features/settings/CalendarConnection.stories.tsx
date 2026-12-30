import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { CalendarConnection } from '#src/components/features/settings/CalendarConnection/CalendarConnection.tsx';
import { CLOCK } from '#stories/sample-data.ts';

const UNCHECKED = { checkedAt: null, busy: [] };

const meta = {
  component: CalendarConnection,
  args: {
    state: { kind: 'ready', data: { ...UNCHECKED, kind: 'disconnected' } },
    clock: CLOCK,
    notice: { text: '' },
    disconnect: fn(),
    retry: fn(),
  },
} satisfies Meta<typeof CalendarConnection>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Disconnected: Story = {};
export const Connected: Story = {
  args: {
    state: {
      kind: 'ready',
      data: { kind: 'connected', checkedAt: '2027-01-04T11:50:00.000Z', busy: [] },
    },
  },
};
export const CouldNotCheck: Story = {
  args: { state: { kind: 'ready', data: { ...UNCHECKED, kind: 'connected' } } },
};
export const Lapsed: Story = {
  args: { state: { kind: 'ready', data: { ...UNCHECKED, kind: 'lapsed' } } },
};
export const Unavailable: Story = {
  args: { state: { kind: 'ready', data: { ...UNCHECKED, kind: 'unavailable' } } },
};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
