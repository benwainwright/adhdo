import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { InboxPage } from '#src/pages/InboxPage.tsx';
import { BATHROOM, DENTIST } from '#stories/sample-data.ts';

const meta = {
  component: InboxPage,
  args: {
    capture: { captured: [], notice: '', add: fn(), saveAgain: fn() },
    inbox: {
      state: { kind: 'ready', data: [DENTIST] },
      notice: { text: '' },
      sort: fn(() => Promise.resolve('saved' as const)),
      retry: fn(),
    },
    notes: { state: { kind: 'ready', data: [BATHROOM] }, sort: fn(), retry: fn() },
  },
} satisfies Meta<typeof InboxPage>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
