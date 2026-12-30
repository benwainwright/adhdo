import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ProjectForm } from '#src/components/domain/projects/ProjectForm/ProjectForm.tsx';
import { SHELVES } from '#stories/sample-data.ts';

const meta = {
  component: ProjectForm,
  args: {
    name: 'New project',
    saveLabel: 'Save project',
    start: {},
    save: fn(() => Promise.resolve()),
    close: fn(),
  },
} satisfies Meta<typeof ProjectForm>;
export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};
export const Editing: Story = { args: { name: 'Edit Build shelves', start: SHELVES } };
