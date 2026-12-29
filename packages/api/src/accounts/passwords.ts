import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from 'node:crypto';
import { promisify } from 'node:util';

const SALT_BYTES = 16;
const KEY_BYTES = 64;
const COST: ScryptOptions = { cost: 16_384, blockSize: 8, parallelization: 5 };

const deriveKey = promisify<string, Buffer, number, ScryptOptions, Buffer>(scrypt);

const HASH_OF_NO_PASSWORD = Buffer.alloc(SALT_BYTES + KEY_BYTES).toString('base64url');

export async function hashPassword(password: string) {
  const salt = randomBytes(SALT_BYTES);
  const key = await deriveKey(password, salt, KEY_BYTES, COST);
  return Buffer.concat([salt, key]).toString('base64url');
}

export async function isPasswordCorrectInConstantTime(
  password: string,
  hash: string = HASH_OF_NO_PASSWORD,
) {
  const saved = Buffer.from(hash, 'base64url');
  const key = await deriveKey(password, saved.subarray(0, SALT_BYTES), KEY_BYTES, COST);
  return timingSafeEqual(key, saved.subarray(SALT_BYTES));
}
