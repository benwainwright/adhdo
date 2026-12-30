import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { FirstStepForm } from '#src/components/domain/tasks/FirstStepForm/FirstStepForm.tsx';

const meta = {
  component: FirstStepForm,
  args: { title: 'Plan the garden', save: fn(() => Promise.resolve()), close: fn() },
} satisfies Meta<typeof FirstStepForm>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
