import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { DoneButton } from '#src/components/core/DoneButton/DoneButton.tsx';

const meta = {
  component: DoneButton,
  args: { subject: 'Renew passport', onPress: fn() },
} satisfies Meta<typeof DoneButton>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
