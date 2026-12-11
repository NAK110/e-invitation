import { describe, expect, it } from 'vitest';
import {
  buildIcs,
  formatDate,
  formatTimeRange,
  googleCalendarUrl,
  isPastDeadline,
  responsesClosedMessage,
} from './event-time';

const party = {
  name: 'Year-End Party, 2027',
  tagline: 'Light up; the year',
  startsAt: '2027-12-17T17:00:00+07:00',
  endsAt: '2027-12-17T22:00:00+07:00',
  responseDeadline: '2027-12-13T23:59:00+07:00',
  timeZone: 'Asia/Phnom_Penh',
  venue: { name: 'Rooftop', address: 'Phnom Penh', mapUrl: '' },
  host: 'Lumen Studio',
  contact: 'events@lumenstudio.example',
};

describe('event time', () => {
  it('formats in the event time zone, not the server one', () => {
    expect(formatDate(party.startsAt, party.timeZone)).toBe(
      'Friday, 17 December 2027'
    );
    expect(formatTimeRange(party)).toBe('5:00 PM to 10:00 PM');
  });

  it('closes responses one minute after the deadline', () => {
    expect(isPastDeadline(party, new Date('2027-12-13T23:59:00+07:00'))).toBe(
      false
    );
    expect(isPastDeadline(party, new Date('2027-12-14T00:00:00+07:00'))).toBe(
      true
    );
  });

  it('tells a guest who missed the deadline whom to contact', () => {
    expect(responsesClosedMessage(party)).toBe(
      'Responses closed on Monday, 13 December 2027. To reply or change your answer, contact Lumen Studio at events@lumenstudio.example.'
    );
  });

  it('builds a Google Calendar link in UTC', () => {
    const url = new URL(googleCalendarUrl(party));
    expect(url.searchParams.get('dates')).toBe(
      '20271217T100000Z/20271217T150000Z'
    );
  });

  it('escapes commas and semicolons in the calendar file', () => {
    const ics = buildIcs(party);
    expect(ics).toContain('SUMMARY:Year-End Party\\, 2027');
    expect(ics).toContain('DESCRIPTION:Light up\\; the year');
    expect(ics).toContain('DTSTART:20271217T100000Z');
  });

  it('escapes backslashes in the calendar file', () => {
    const ics = buildIcs({ ...party, tagline: 'Rooftop \\ Level 9' });
    expect(ics).toContain('DESCRIPTION:Rooftop \\\\ Level 9');
  });
});
