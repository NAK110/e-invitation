import { event } from '@/content/event';
import { guestNames } from '@/content/guests';
import { resetDemoData } from '@/lib/guest-list';

export async function GET(request: Request) {
  if (!event.demo) return new Response(null, { status: 404 });

  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response(null, { status: 401 });
  }

  await resetDemoData(guestNames);
  return Response.json({ reset: true });
}
