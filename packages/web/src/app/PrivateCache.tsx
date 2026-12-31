import { QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { usePrivateCache } from './usePrivateCache.ts';

export function PrivateCache({ children }: { readonly children: ReactNode }) {
  return <QueryClientProvider client={usePrivateCache()}>{children}</QueryClientProvider>;
}
