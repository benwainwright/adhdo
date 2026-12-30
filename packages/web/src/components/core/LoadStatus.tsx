import { Button } from './Button.tsx';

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
  return kind === 'loading' ? (
    <p role="status">{`Loading ${what}…`}</p>
  ) : (
    <>
      <p role="alert">{`Couldn’t load ${what}.`}</p>
      <Button label="Try again" description={`Try again to load ${what}`} onPress={retry} />
    </>
  );
}
