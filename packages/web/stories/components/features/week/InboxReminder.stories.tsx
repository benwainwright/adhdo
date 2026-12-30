import type { Meta, StoryObj } from '@storybook/react-vite';
import { InboxReminder } from '#src/components/features/week/InboxReminder.tsx';

const meta = { component: InboxReminder, args: { count: 5 } } satisfies Meta<typeof InboxReminder>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Several: Story = {};
export const One: Story = { args: { count: 1 } };
