import type { Meta, StoryObj } from '@storybook/react-vite';
import type { ComponentType } from 'react';
import { fn } from 'storybook/test';
import { TaskScore } from '#src/components/domain/tasks/TaskScore/TaskScore.tsx';
import { KnownWorkload, type WorkloadSource } from '#src/data/known-workload.ts';
import { CLOCK, PASSPORT, PLUMBER } from '#stories/sample-data.ts';
import { PLAN, WEEK } from '#stories/sample-week.ts';

const withState = (state: WorkloadSource['state']) => (Story: ComponentType) => (
  <KnownWorkload value={{ state, retry: fn() }}>
    <Story />
  </KnownWorkload>
);

const withWork = withState({
  kind: 'ready',
  data: { workload: { ...WEEK, plan: PLAN }, clock: CLOCK },
});

const meta = {
  component: TaskScore,
  args: { task: PASSPORT },
} satisfies Meta<typeof TaskScore>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Ready: Story = { decorators: [withWork] };
export const NotSuggested: Story = { args: { task: PLUMBER }, decorators: [withWork] };
export const NothingCounts: Story = {
  args: { task: { ...PASSPORT, id: PLUMBER.id, createdAt: CLOCK.now.toISOString() } },
  decorators: [withWork],
};
export const Loading: Story = { decorators: [withState({ kind: 'loading' })] };
export const Failed: Story = { decorators: [withState({ kind: 'failed' })] };
