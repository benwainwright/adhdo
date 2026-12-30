import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notice } from '#src/components/core/Notice/Notice.tsx';
import { NoticeArea } from '#src/components/core/NoticeArea/NoticeArea.tsx';

const meta = {
  component: NoticeArea,
  args: {
    children: (
      <>
        <Notice text="Saved." />
        <Notice text="Kept as a note." />
      </>
    ),
  },
} satisfies Meta<typeof NoticeArea>;
export default meta;

export const TwoAtOnce: StoryObj<typeof meta> = {};
