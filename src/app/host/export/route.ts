import { isHost } from '@/lib/host-session';
import { toCsv } from '@/lib/csv';
import { listHostRows } from '@/lib/responses';

export async function GET() {
  if (!(await isHost())) {
    return new Response('Sign in at /host first.', { status: 401 });
  }

  const rows = await listHostRows();
  const csv = toCsv([
    ['Guest', 'Walk-in', 'Response', 'Dietary note', 'Message', 'Responded at'],
    ...rows.map(row => [
      row.name,
      row.isWalkIn ? 'yes' : 'no',
      row.attending === null
        ? 'No reply'
        : row.attending
          ? 'Attending'
          : 'Not attending',
      row.dietaryNote,
      row.wish,
      row.respondedAt?.toISOString() ?? null,
    ]),
  ]);

  // * The byte order mark makes Excel read the file as UTF-8, so Khmer names stay readable.
  return new Response(`\uFEFF${csv}`, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="responses.csv"',
    },
  });
}
