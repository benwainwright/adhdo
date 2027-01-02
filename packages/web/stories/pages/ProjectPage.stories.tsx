import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ProjectPage } from '#src/pages/ProjectPage.tsx';
import { SHELVES } from '#stories/sample-data.ts';

const meta = {
  component: ProjectPage,
  args: {
    heading: 'Edit project',
    saveLabel: 'Save',
    state: { kind: 'ready', data: SHELVES },
    save: fn(() => Promise.resolve()),
    close: fn(),
    retry: fn(),
  },
} satisfies Meta<typeof ProjectPage>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Editing: Story = {};
export const New: Story = {
  args: { heading: 'New project', saveLabel: 'Save project', state: { kind: 'ready', data: {} } },
};
export const Missing: Story = { args: { state: { kind: 'ready', data: undefined } } };
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
