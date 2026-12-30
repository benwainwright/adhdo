import { Link } from 'react-router';
import { Part } from '#src/components/core/Part/Part.tsx';

interface InboxReminderProperties {
  readonly count: number;
}

export function InboxReminder({ count }: InboxReminderProperties) {
  return count === 0 ? null : (
    <Part name="Still in your inbox">
      <p>
        {count === 1
          ? 'One thing is waiting to be sorted. '
          : `${String(count)} things are waiting to be sorted. Two or three is plenty. `}
        <Link to="/inbox">Sort a few</Link>
      </p>
    </Part>
  );
}
