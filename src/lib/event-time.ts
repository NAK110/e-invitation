import type { EventContent } from '@/lib/event';

type Timing = Pick<
  EventContent,
  'startsAt' | 'endsAt' | 'timeZone' | 'responseDeadline'
>;

export function formatDate(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone,
  }).format(new Date(iso));
}

export function formatTime(iso: string, timeZone: string): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone,
  }).format(new Date(iso));
}

export function formatTimeRange(event: Timing): string {
  return `${formatTime(event.startsAt, event.timeZone)} to ${formatTime(event.endsAt, event.timeZone)}`;
}

export function responsesClosedMessage(
  event: Timing & Pick<EventContent, 'host' | 'contact'>
): string {
  return `Responses closed on ${formatDate(event.responseDeadline, event.timeZone)}. To reply or change your answer, contact ${event.host} at ${event.contact}.`;
}

export function isPastDeadline(event: Timing, now: Date): boolean {
  return now.getTime() > new Date(event.responseDeadline).getTime();
}

function toCalendarStamp(iso: string): string {
  return new Date(iso)
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
}

type CalendarEvent = Timing & Pick<EventContent, 'name' | 'tagline' | 'venue'>;

export function googleCalendarUrl(event: CalendarEvent): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: event.name,
    dates: `${toCalendarStamp(event.startsAt)}/${toCalendarStamp(event.endsAt)}`,
    details: event.tagline,
    location: `${event.venue.name}, ${event.venue.address}`,
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

// * RFC 5545 requires commas, semicolons and backslashes in text values to be escaped.
function escapeIcsText(text: string): string {
  return text.replace(/[\\;,]/g, match => `\\${match}`).replace(/\n/g, '\\n');
}

export function buildIcs(event: CalendarEvent): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//e-invitation//EN',
    'BEGIN:VEVENT',
    `UID:${toCalendarStamp(event.startsAt)}@e-invitation`,
    `DTSTAMP:${toCalendarStamp(event.startsAt)}`,
    `DTSTART:${toCalendarStamp(event.startsAt)}`,
    `DTEND:${toCalendarStamp(event.endsAt)}`,
    `SUMMARY:${escapeIcsText(event.name)}`,
    `DESCRIPTION:${escapeIcsText(event.tagline)}`,
    `LOCATION:${escapeIcsText(`${event.venue.name}, ${event.venue.address}`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
    '',
  ].join('\r\n');
}
