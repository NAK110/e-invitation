import 'server-only';
import { createHmac, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { event } from '@/content/event';

export const HOST_COOKIE = 'host_session';

function hostPassword(): string | undefined {
  return process.env.HOST_PASSWORD || event.demo?.hostPassword;
}

// * The token is derived from the password, so changing HOST_PASSWORD signs every host out.
function tokenFor(password: string): string {
  return createHmac('sha256', password)
    .update('e-invitation-host-session')
    .digest('hex');
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function checkPassword(attempt: string): string | null {
  const password = hostPassword();
  if (!password || !safeEqual(attempt, password)) return null;
  return tokenFor(password);
}

export async function isHost(): Promise<boolean> {
  const password = hostPassword();
  const token = (await cookies()).get(HOST_COOKIE)?.value;
  if (!password || !token) return false;
  return safeEqual(token, tokenFor(password));
}
