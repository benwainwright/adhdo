import { DEFAULT_TIME_ZONE, findInstant, type BusyTime } from '@starter/core';
import { z } from 'zod';

const eventEdge = z.union([
  z.object({ dateTime: z.iso.datetime({ offset: true }) }),
  z.object({ date: z.iso.date() }),
]);

const word = z.string().optional();
const attendee = z.object({ self: z.boolean().optional(), responseStatus: word });

const googleEvent = z.object({
  summary: z.string().default(''),
  status: word,
  transparency: word,
  eventType: word,
  attendees: z.array(attendee).default([]),
  start: eventEdge.optional(),
  end: eventEdge.optional(),
});
type GoogleEvent = z.infer<typeof googleEvent>;

export const googleEvents = z.object({ items: z.array(googleEvent).default([]) });

export const EVENT_FIELDS =
  'items(summary,status,transparency,eventType,start,end,attendees(self,responseStatus))';

const MARKERS = new Set(['workingLocation', 'birthday']);

const isDeclined = ({ attendees }: GoogleEvent) =>
  attendees.some(({ self, responseStatus }) => self === true && responseStatus === 'declined');

const isBusy = (event: GoogleEvent) =>
  event.status !== 'cancelled' &&
  event.transparency !== 'transparent' &&
  !MARKERS.has(event.eventType ?? '') &&
  !isDeclined(event);

const toInstant = (edge: z.infer<typeof eventEdge>) =>
  ('date' in edge
    ? findInstant({ date: edge.date, time: '00:00' }, DEFAULT_TIME_ZONE)
    : new Date(edge.dateTime)
  ).toISOString();

export const listBusyTimes = ({ items }: z.infer<typeof googleEvents>): BusyTime[] =>
  items
    .filter((event) => isBusy(event))
    .flatMap(({ summary, start, end }) =>
      start && end ? { title: summary, startsAt: toInstant(start), endsAt: toInstant(end) } : [],
    );
