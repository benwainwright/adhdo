import { createHash, randomBytes } from 'node:crypto';

const TOKEN_BYTES = 32;

export const SESSION_COOKIE = 'session';
export const SESSION_SECONDS = 2_592_000;

const MILLISECONDS = 1000;

export const createToken = () => randomBytes(TOKEN_BYTES).toString('base64url');

export const hashToken = (token: string) => createHash('sha256').update(token).digest('base64url');

export const getSessionExpiry = () => new Date(Date.now() + SESSION_SECONDS * MILLISECONDS);
