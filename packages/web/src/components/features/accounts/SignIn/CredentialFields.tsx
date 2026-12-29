import { TextField } from '#src/components/core/TextField/TextField.tsx';
import type { useSignIn } from './useSignIn.ts';

export function CredentialFields({ form }: { readonly form: ReturnType<typeof useSignIn> }) {
  return (
    <>
      <TextField
        name="email"
        label="Email"
        type="email"
        autoComplete="username"
        value={form.email}
        onChange={form.setEmail}
      />
      <TextField
        {...form.text.passwordField}
        name="password"
        label={form.text.passwordLabel}
        type="password"
        value={form.password}
        onChange={form.setPassword}
      />
    </>
  );
}
