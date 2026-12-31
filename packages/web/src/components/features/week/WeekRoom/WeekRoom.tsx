import type { BusyTime, Clock, WeekRoom as Room } from '@starter/core';
import { Part } from '#src/components/core/Part/Part.tsx';
import { Commitments } from '#src/components/domain/calendar/Commitments.tsx';
import { listRoomNotes } from './describe-room.ts';

export interface WeekRoomProperties {
  readonly room: Room;
  readonly commitments: readonly BusyTime[];
  readonly clock: Clock;
}

export function WeekRoom({ room, commitments, clock }: WeekRoomProperties) {
  const notes = listRoomNotes(room);
  return notes.length === 0 ? null : (
    <Part isFramed name="Room this week">
      {notes.map((note) => (
        <p key={note}>{note}</p>
      ))}
      <Commitments showsDay commitments={commitments} clock={clock} />
    </Part>
  );
}
