import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { Button } from '#src/components/core/Button.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';

const meta = { component: PageHeader, args: { title: 'Tasks' } } satisfies Meta<typeof PageHeader>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {};
export const WithHint: Story = { args: { hint: 'Wednesday 30 December' } };
export const WithButton: Story = {
  args: { children: <Button isMain label="New task" onPress={fn()} /> },
};
