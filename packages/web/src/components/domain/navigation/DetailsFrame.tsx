import { ArrowLeft, SearchX } from 'lucide-react';
import type { ReactNode } from 'react';
import { Button } from '#src/components/core/Button.tsx';
import { Empty } from '#src/components/core/Empty/Empty.tsx';
import { LoadStatus, type Loadable } from '#src/components/core/LoadStatus.tsx';
import { PageHeader } from '#src/components/core/PageHeader/PageHeader.tsx';
import { Panel } from '#src/components/core/Panel/Panel.tsx';

export interface DetailsSource<Start> {
  readonly heading: string;
  readonly state: Loadable<Start | undefined>;
  readonly close: () => void;
  readonly retry: () => void;
}

interface DetailsFrameProperties<Start> {
  readonly what: string;
  readonly source: DetailsSource<Start>;
  readonly children: (start: Start) => ReactNode;
}

export function DetailsFrame<Start>({ what, source, children }: DetailsFrameProperties<Start>) {
  const { heading, state, retry } = source;
  return (
    <main>
      <PageHeader title={heading}>
        <Button look="bare" icon={ArrowLeft} label="Back" onPress={source.close} />
      </PageHeader>
      {state.kind !== 'ready' && (
        <LoadStatus kind={state.kind} what={`this ${what}`} retry={retry} />
      )}
      {state.kind === 'ready' && state.data === undefined && (
        <Empty icon={SearchX} text={`This ${what} isn’t here any more.`} />
      )}
      {state.kind === 'ready' && state.data !== undefined && <Panel>{children(state.data)}</Panel>}
    </main>
  );
}
