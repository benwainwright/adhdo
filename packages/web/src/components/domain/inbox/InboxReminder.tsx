import { LinkButton } from '#src/components/core/LinkButton/LinkButton.tsx';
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
      <LinkButton to="/inbox" label="Sort a few" />
    </Part>
  );
}
