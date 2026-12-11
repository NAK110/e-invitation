import { event } from '@/content/event';
import { buildIcs } from '@/lib/event-time';

export function GET() {
  return new Response(buildIcs(event), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': 'attachment; filename="invitation.ics"',
    },
  });
}
