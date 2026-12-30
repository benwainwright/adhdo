import type { Meta, StoryObj } from '@storybook/react-vite';
import { Panel } from '#src/components/core/Panel/Panel.tsx';

const meta = {
  component: Panel,
  args: { children: <p>Anything that belongs together.</p> },
} satisfies Meta<typeof Panel>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
