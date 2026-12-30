import type { BusyTime } from '@starter/core';

export type EventsAnswer =
  | { readonly kind: 'events'; readonly busy: readonly BusyTime[] }
  | { readonly kind: 'refused' | 'failed' };

export interface ConsentRequest {
  readonly state: string;
  readonly challenge: string;
}

export interface TokenGrant {
  readonly code: string;
  readonly verifier: string;
}

export interface CalendarProvider {
  readonly buildConsentUrl: (request: ConsentRequest) => string;
  readonly fetchToken: (grant: TokenGrant) => Promise<string | undefined>;
  readonly fetchEvents: (token: string, now: Date) => Promise<EventsAnswer>;
  readonly removeAccess: (token: string) => Promise<void>;
}

export interface CalendarSource {
  readonly provider: CalendarProvider;
  readonly secret: string;
}
