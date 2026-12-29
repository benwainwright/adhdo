import type { Greeting } from '@starter/core';

export function GreetingText({ message }: Readonly<Greeting>) {
  return <p>{message}</p>;
}
