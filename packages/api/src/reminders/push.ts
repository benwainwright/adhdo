import { createECDH } from 'node:crypto';
import { sendNotification, WebPushError } from 'web-push';
import type { StoredDevice } from '#src/data/push-devices-repository.ts';
import { HttpStatus } from '#src/http-status.ts';

export type Delivery =
  | { readonly kind: 'sent' }
  | { readonly kind: 'gone' }
  | { readonly kind: 'failed'; readonly error: string };

export interface Push {
  readonly publicKey: string;
  readonly send: (device: StoredDevice, message: object) => Promise<Delivery>;
}

interface WebPushOptions {
  readonly privateKey: string;
  readonly subject: string;
  readonly deliver?: typeof sendNotification;
}

const LIFE_SECONDS = 10_800;
const LONGEST_WAIT_MS = 10_000;

export function derivePublicKey(privateKey: string) {
  const curve = createECDH('prime256v1');
  curve.setPrivateKey(Buffer.from(privateKey, 'base64url'));
  return curve.getPublicKey().toString('base64url');
}

function describeFailure(error: unknown): Delivery {
  if (!(error instanceof WebPushError)) {
    return { kind: 'failed', error: 'No answer from the push service' };
  }
  return error.statusCode === HttpStatus.NotFound || error.statusCode === HttpStatus.Gone
    ? { kind: 'gone' }
    : { kind: 'failed', error: `The push service answered ${String(error.statusCode)}` };
}

export function createWebPush({
  privateKey,
  subject,
  deliver = sendNotification,
}: WebPushOptions): Push {
  const publicKey = derivePublicKey(privateKey);
  const options = {
    vapidDetails: { subject, publicKey, privateKey },
    TTL: LIFE_SECONDS,
    timeout: LONGEST_WAIT_MS,
  };
  return {
    publicKey,
    send: async ({ endpoint, p256dh, auth }, message) => {
      try {
        await deliver({ endpoint, keys: { p256dh, auth } }, JSON.stringify(message), options);
        return { kind: 'sent' };
      } catch (error) {
        return describeFailure(error);
      }
    },
  };
}
