import type { Meta, StoryObj } from '@storybook/react-vite';
import { Part } from '#src/components/core/Part/Part.tsx';

const meta = {
  component: Part,
  args: { name: 'Real deadlines', children: <p>Nothing close.</p> },
} satisfies Meta<typeof Part>;
export default meta;

export const Ready: StoryObj<typeof meta> = {};
export const Framed: StoryObj<typeof meta> = { args: { isFramed: true } };
export const WithoutHeading: StoryObj<typeof meta> = { args: { heading: '' } };
