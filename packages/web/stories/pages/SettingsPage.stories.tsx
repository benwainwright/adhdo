import type { Meta, StoryObj } from '@storybook/react-vite';
import { USUAL_PREFERENCES } from '@starter/core';
import { fn } from 'storybook/test';
import { SettingsPage } from '#src/pages/SettingsPage.tsx';
import { KEYS } from '#stories/sample-keys.ts';
import { CLOCK } from '#stories/sample-data.ts';

const notice = { text: '' };

const meta = {
  component: SettingsPage,
  args: {
    person: { email: 'ada@example.com', hasFailedToSignOut: false, signOut: fn() },
    reminders: {
      state: { kind: 'ready', data: { here: { kind: 'off', publicKey: 'public' }, others: [] } },
      notice,
      turnOn: fn(),
      turnOff: fn(),
      sendTest: fn(),
      remove: fn(),
      retry: fn(),
    },
    calendar: {
      state: { kind: 'ready', data: { kind: 'disconnected', checkedAt: null, busy: [] } },
      clock: CLOCK,
      notice,
      disconnect: fn(),
      retry: fn(),
    },
    preferences: {
      kind: 'ready',
      data: {
        rest: { pausedUntil: null, clock: CLOCK, notice, takeBreak: fn(), endBreak: fn() },
        form: { start: USUAL_PREFERENCES, notice, save: fn(() => Promise.resolve()) },
      },
    },
    retry: fn(),
    keys: KEYS,
    accounts: undefined,
  },
} satisfies Meta<typeof SettingsPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Member: Story = {};
export const Loading: Story = { args: { preferences: { kind: 'loading' } } };
export const Failed: Story = { args: { preferences: { kind: 'failed' } } };
export const Administrator: Story = {
  args: {
    accounts: {
      state: {
        kind: 'ready',
        accounts: [{ id: '1', email: 'grace@example.com', role: 'member', status: 'pending' }],
      },
      notice: '',
      retry: fn(),
      approve: fn(),
    },
  },
};
