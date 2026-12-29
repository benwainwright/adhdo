import { z } from 'zod';

const LONGEST_EMAIL = 254;
const LONGEST_PASSWORD = 128;
export const SHORTEST_PASSWORD = 12;

const email = z.string().trim().toLowerCase().max(LONGEST_EMAIL).pipe(z.email());

export const credentials = z.object({ email, password: z.string().min(1).max(LONGEST_PASSWORD) });
export type Credentials = z.infer<typeof credentials>;

export const registration = z.object({
  email,
  password: z.string().min(SHORTEST_PASSWORD).max(LONGEST_PASSWORD),
});

export const account = z.object({
  id: z.uuid(),
  email: z.string(),
  role: z.enum(['member', 'admin']),
  status: z.enum(['pending', 'active']),
});
export type Account = z.infer<typeof account>;

export const accountList = z.object({ accounts: z.array(account) });

export const session = z.object({ user: account.nullable() });
