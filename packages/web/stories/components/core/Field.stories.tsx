import type { Meta, StoryObj } from '@storybook/react-vite';
import { Field } from '#src/components/core/Field/Field.tsx';

const meta = {
  component: Field,
  args: { id: 'example', label: 'Title', children: <input id="example" /> },
} satisfies Meta<typeof Field>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
