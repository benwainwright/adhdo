import { Link } from 'react-router';
import { Part } from '#src/components/core/Part/Part.tsx';

interface InboxReminderProperties {
  readonly count: number;
}

export function InboxReminder({ count }: InboxReminderProperties) {
  return count === 0 ? null : (
    <Part isFramed name="Still in your inbox">
      <p>
        {count === 1
          ? 'One thing is waiting to be sorted.'
          : `${String(count)} things are waiting to be sorted. Two or three is plenty.`}
      </p>
      <div>
        <Link to="/inbox" className="page-link">
          Sort a few
        </Link>
      </div>
    </Part>
  );
}
