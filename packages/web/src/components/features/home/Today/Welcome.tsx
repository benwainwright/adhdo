import { Link } from 'react-router';
import { ButtonRow } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';

interface WelcomeProperties {
  readonly close: () => void;
}

export function Welcome({ close }: WelcomeProperties) {
  const actions = [{ label: 'Just carry on', onPress: close }];
  return (
    <Part isFramed name="Welcome back">
      <p>
        There’s nothing to catch up on. If you’d like a fresh start,{' '}
        <Link to="/week">plan a small week</Link>.
      </p>
      <ButtonRow name="Or" actions={actions} />
    </Part>
  );
}
