import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';

const actions = [
  { label: 'Done', isMain: true, onPress: fn() },
  { label: 'Not now', onPress: fn() },
];

const meta = {
  component: ButtonRow,
  args: { name: 'Actions', actions },
} satisfies Meta<typeof ButtonRow>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const AboutSomething: Story = { args: { subject: 'Renew passport' } };
