import { Skeleton } from 'antd';
import { Button } from './Button.tsx';
import { Panel } from './Panel/Panel.tsx';

export type Loadable<Data> =
  | { readonly kind: 'loading' }
  | { readonly kind: 'failed' }
  | { readonly kind: 'ready'; readonly data: Data };

interface LoadStatusProperties {
  readonly kind: 'loading' | 'failed';
  readonly what: string;
  readonly retry: () => void;
}

export function LoadStatus({ kind, what, retry }: LoadStatusProperties) {
  return (
    <Panel>
      {kind === 'loading' ? (
        <>
          <p role="status">{`Loading ${what}…`}</p>
          <Skeleton active title={false} paragraph={{ rows: 2 }} />
        </>
      ) : (
        <>
          <p role="alert">{`Couldn’t load ${what}.`}</p>
          <div>
            <Button label="Try again" description={`Try again to load ${what}`} onPress={retry} />
          </div>
        </>
      )}
    </Panel>
  );
}
