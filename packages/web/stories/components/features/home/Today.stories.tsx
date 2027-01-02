import type { Meta, StoryObj } from '@storybook/react-vite';
import { Today } from '#src/components/features/home/Today/Today.tsx';
import { DINNER } from '#stories/sample-calendar.ts';
import { GARDEN, PASSPORT } from '#stories/sample-data.ts';
import { MEDIUM, TODAY, WORK } from '#stories/sample-today.ts';

const meta = { component: Today, args: TODAY } satisfies Meta<typeof Today>;
export default meta;
type Story = StoryObj<typeof meta>;

const EMPTY = { tasks: [], projects: [], responsibilities: [], finished: [] };
const BIG = { ...GARDEN, deferredUntil: null, effort: 'high' as const };

export const Answered: Story = {};
export const InboxWaiting: Story = { args: { inboxCount: 4 } };
export const Asking: Story = { args: { state: { kind: 'ready', data: WORK } } };
export const FromReminder: Story = {
  args: {
    state: { kind: 'ready', data: WORK },
    reminded: { ...TODAY.reminded, id: PASSPORT.id },
  },
};
export const Returning: Story = {
  args: {
    state: { kind: 'ready', data: WORK },
    welcome: { ...TODAY.welcome, isWelcoming: true },
  },
};
export const Resting: Story = {
  args: { state: { kind: 'ready', data: { ...WORK, checkIn: { ...MEDIUM, energy: 'rest' } } } },
};
export const KeptForRest: Story = {
  args: { state: { kind: 'ready', data: WORK }, availability: { kind: 'rest' } },
};
export const FullCalendar: Story = {
  args: {
    state: { kind: 'ready', data: WORK },
    availability: { kind: 'busy' },
    commitments: [DINNER],
  },
};
export const SomeFreeTime: Story = {
  args: {
    state: { kind: 'ready', data: WORK },
    availability: { kind: 'free', minutes: 90 },
    commitments: [DINNER],
  },
};
export const LongDay: Story = {
  args: {
    state: { kind: 'ready', data: { ...WORK, checkIn: { ...MEDIUM, energy: 'low' } } },
    availability: { kind: 'free', minutes: 180 },
    commitments: [DINNER],
    isLongDay: true,
  },
};
export const CalendarUnknown: Story = {
  args: { state: { kind: 'ready', data: WORK }, availability: { kind: 'unknown' } },
};
export const NothingFits: Story = {
  args: { state: { kind: 'ready', data: { ...EMPTY, tasks: [BIG], checkIn: MEDIUM } } },
};
export const AllDone: Story = {
  args: {
    session: {
      ...TODAY.session,
      recall: () => ({
        on: MEDIUM.on,
        total: 1,
        askedFor: null,
        checkInId: MEDIUM.id,
        ids: [],
        finished: [{ id: 'finished', minutes: 10 }],
      }),
    },
  },
};
export const Empty: Story = {
  args: { state: { kind: 'ready', data: { ...EMPTY, checkIn: MEDIUM } } },
};
export const Loading: Story = { args: { state: { kind: 'loading' } } };
export const Failed: Story = { args: { state: { kind: 'failed' } } };
