import type { CalendarStatus, Clock } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { Notice, type NoticeProperties } from '#src/components/core/Notice/Notice.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';
import { Part } from '#src/components/core/Part/Part.tsx';
import styles from './CalendarConnection.module.css';
import { describeConnection } from './describe-connection.ts';

export interface CalendarConnectionProperties {
  readonly state: Loadable<CalendarStatus>;
  readonly clock: Clock;
  readonly notice: NoticeProperties;
  readonly disconnect: () => void;
  readonly retry: () => void;
}

interface ConnectionProperties extends Pick<CalendarConnectionProperties, 'clock' | 'disconnect'> {
  readonly calendar: CalendarStatus;
}

function Connection({ calendar, clock, disconnect }: ConnectionProperties) {
  const { kind } = calendar;
  const canConnect = kind === 'disconnected' || kind === 'lapsed';
  const canDisconnect = kind === 'connected' || kind === 'lapsed';
  return (
    <>
      <p>{describeConnection(calendar, clock)}</p>
      {canConnect && (
        <div>
          <a className={styles['connect']} href="/api/calendar/connect">
            {kind === 'lapsed' ? 'Connect Google Calendar again' : 'Connect Google Calendar'}
          </a>
        </div>
      )}
      {canDisconnect && (
        <div>
          <Button
            look="quiet"
            label="Disconnect"
            description="Disconnect your calendar"
            onPress={disconnect}
          />
        </div>
      )}
    </>
  );
}

export function CalendarConnection({
  state,
  clock,
  notice,
  disconnect,
  retry,
}: CalendarConnectionProperties) {
  return (
    <Part name="Calendar">
      <div className={styles['calendar']}>
        {state.kind === 'ready' ? (
          <Panel>
            <Connection calendar={state.data} clock={clock} disconnect={disconnect} />
          </Panel>
        ) : (
          <LoadStatus kind={state.kind} what="your calendar" retry={retry} />
        )}
      </div>
      <Notice {...notice} />
    </Part>
  );
}
