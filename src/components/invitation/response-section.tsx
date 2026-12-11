import { connection } from 'next/server';
import { event } from '@/content/event';
import { isPastDeadline, responsesClosedMessage } from '@/lib/event-time';
import { listGuests } from '@/lib/responses';
import { ResponseForm } from './response-form';

export async function ResponseSection() {
  // * The guest list and the deadline check must run per request, never at build time.
  await connection();
  const guests = await listGuests();

  return (
    <ResponseForm
      guests={guests}
      closed={isPastDeadline(event, new Date())}
      closedMessage={responsesClosedMessage(event)}
    />
  );
}
