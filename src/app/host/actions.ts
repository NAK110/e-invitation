'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { checkPassword, HOST_COOKIE } from '@/lib/host-session';

export async function signIn(
  _previous: string | null,
  formData: FormData
): Promise<string | null> {
  const token = checkPassword(String(formData.get('password') ?? ''));
  if (!token) return "That password doesn't match. Check it and try again.";

  (await cookies()).set(HOST_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/host',
    maxAge: 60 * 60 * 24 * 7,
  });
  redirect('/host');
}

export async function signOut() {
  (await cookies()).delete({ name: HOST_COOKIE, path: '/host' });
  redirect('/host');
}
