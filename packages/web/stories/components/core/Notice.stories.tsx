import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Notice } from '#src/components/core/Notice/Notice.tsx';

const meta = { component: Notice } satisfies Meta<typeof Notice>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = { args: { text: 'Saved.' } };
export const Undoable: Story = { args: { text: 'Done. Nice one.', undo: fn() } };
export const Empty: Story = { args: { text: '' } };
