import type { Meta, StoryObj } from '@storybook/react-vite';
import { USUAL_PREFERENCES } from '@starter/core';
import { fn } from 'storybook/test';
import { PreferencesForm } from '#src/components/features/settings/PreferencesForm/PreferencesForm.tsx';

const meta = {
  component: PreferencesForm,
  args: {
    start: USUAL_PREFERENCES,
    notice: { text: '' },
    save: fn(() => Promise.resolve()),
  },
} satisfies Meta<typeof PreferencesForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = {};
export const Saved: Story = { args: { notice: { text: 'Saved.' } } };
