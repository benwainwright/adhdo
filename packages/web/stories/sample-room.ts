import type { WeekRoom } from '@starter/core';

export const OPEN_WEEK: WeekRoom = {
  knowledge: 'calendar',
  things: 5,
  openDays: ['2027-01-04', '2027-01-05', '2027-01-06', '2027-01-07', '2027-01-08', '2027-01-09'],
  longDays: [],
  tiringDays: [],
  eveningsOff: 2,
};

export const NO_ROOM_KNOWN: WeekRoom = { ...OPEN_WEEK, knowledge: 'none' };
