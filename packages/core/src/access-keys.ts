import { z } from 'zod';

export const LONGEST_KEY_NAME = 60;
export const KEY_ACCESS = ['capture', 'read', 'change'] as const;

export const keyAccess = z.enum(KEY_ACCESS);
export type KeyAccess = z.infer<typeof keyAccess>;

export const newAccessKey = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1).max(LONGEST_KEY_NAME),
  access: keyAccess,
});
export type NewAccessKey = z.infer<typeof newAccessKey>;

export const accessKey = newAccessKey.extend({
  createdAt: z.iso.datetime(),
  lastUsedAt: z.iso.datetime().nullable(),
});
export type AccessKey = z.infer<typeof accessKey>;

export const accessKeyList = z.object({ keys: z.array(accessKey) });

export const createdAccessKey = z.object({ secret: z.string().min(1) });
