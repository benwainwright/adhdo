import type { Meta, StoryObj } from '@storybook/react-vite';
import { fn } from 'storybook/test';
import { ProjectField } from '#src/components/domain/tasks/ProjectField/ProjectField.tsx';
import { KnownProjects } from '#src/data/projects/known-projects.ts';
import { SHELVES, SPANISH } from '#stories/sample-data.ts';

const meta = {
  component: ProjectField,
  args: { value: '', onChange: fn() },
  decorators: [
    (Story) => (
      <KnownProjects value={[SHELVES, SPANISH]}>
        <Story />
      </KnownProjects>
    ),
  ],
} satisfies Meta<typeof ProjectField>;
export default meta;
type Story = StoryObj<typeof meta>;

export const NoProject: Story = {};
export const Chosen: Story = { args: { value: SHELVES.id } };
