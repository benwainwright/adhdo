import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { WeekPage } from '#src/pages/WeekPage.tsx';
import { DINNER } from '#stories/sample-calendar.ts';
import { CLOCK } from '#stories/sample-data.ts';
import { OPEN_WEEK } from '#stories/sample-room.ts';
import { TODAY } from '#stories/sample-today.ts';
import { WEEK } from '#stories/sample-week.ts';

const meta = {
  component: WeekPage,
  args: {
    state: { kind: 'ready', data: WEEK },
    calendar: { room: OPEN_WEEK, commitments: [DINNER] },
    inboxCount: 3,
    notice: { text: '' },
    clock: CLOCK,
    actions: TODAY.actions,
    retry: fn(),
  },
} satisfies Meta<typeof WeekPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
