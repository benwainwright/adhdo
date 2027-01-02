import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DeferChoices } from '#src/components/domain/tasks/DeferChoices/DeferChoices.tsx';

const meta = {
  component: DeferChoices,
  args: { title: 'Renew passport', today: '2027-01-04', defer: fn(), close: fn() },
} satisfies Meta<typeof DeferChoices>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
