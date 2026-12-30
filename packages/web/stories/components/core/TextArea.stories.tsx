import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { TextArea } from '#src/components/core/TextArea.tsx';

const meta = {
  component: TextArea,
  args: { label: 'Notes', maxLength: 100, value: 'Ask about the crown.', onChange: fn() },
} satisfies Meta<typeof TextArea>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
