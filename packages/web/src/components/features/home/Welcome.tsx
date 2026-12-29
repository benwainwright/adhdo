import type { Greeting } from '@starter/core';
import { Button } from '#src/components/core/Button.tsx';
import { GreetingText } from '#src/components/domain/greetings/GreetingText.tsx';

export type GreetingState =
  | { kind: 'loading' }
  | { kind: 'failed' }
  | { kind: 'ready'; greeting: Greeting };
export interface WelcomeProperties {
  readonly state: GreetingState;
  readonly retry: () => void;
}

export function Welcome({ state, retry }: WelcomeProperties) {
  if (state.kind === 'failed') {
    return (
      <>
        <p role="alert">Couldn’t load the greeting.</p>
        <Button label="Try again" onPress={retry} />
      </>
    );
  }
  return state.kind === 'loading' ? (
    <p role="status">Loading…</p>
  ) : (
    <GreetingText {...state.greeting} />
  );
}
