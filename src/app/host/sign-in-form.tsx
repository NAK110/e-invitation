'use client';

import { useActionState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { signIn } from './actions';

export function SignInForm() {
  const passwordRef = useRef<HTMLInputElement>(null);
  const [error, action, pending] = useActionState(
    async (previous: string | null, formData: FormData) => {
      const result = await signIn(previous, formData);
      // * Focus moves here on every failed attempt, including a repeat of the same error, so the field reads its error again.
      if (result) passwordRef.current?.focus();
      return result;
    },
    null
  );

  return (
    <form action={action} className="mx-auto max-w-sm">
      <FieldGroup>
        <Field data-invalid={error ? true : undefined}>
          <FieldLabel htmlFor="password">Host password</FieldLabel>
          <Input
            ref={passwordRef}
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            required
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'password-error' : undefined}
          />
          <FieldError id="password-error">{error}</FieldError>
        </Field>
        <Button type="submit" size="lg" disabled={pending}>
          {pending && <Spinner data-icon="inline-start" />}
          {pending ? 'Signing in…' : 'Sign in'}
        </Button>
      </FieldGroup>
    </form>
  );
}
