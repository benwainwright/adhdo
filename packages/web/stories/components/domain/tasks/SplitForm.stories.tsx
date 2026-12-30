import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { SplitForm } from '#src/components/domain/tasks/SplitForm/SplitForm.tsx';

const meta = {
  component: SplitForm,
  args: { title: 'Plan the garden', save: fn(() => Promise.resolve()), close: fn() },
} satisfies Meta<typeof SplitForm>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
