import Image from 'next/image';
import Link from 'next/link';
import { Suspense } from 'react';
import { CalendarPlus, MapPin } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { event } from '@/content/event';
import {
  formatDate,
  formatTimeRange,
  googleCalendarUrl,
} from '@/lib/event-time';
import { Countdown } from '@/components/invitation/countdown';
import { Cover } from '@/components/invitation/cover';
import { ResponseSection } from '@/components/invitation/response-section';
import { SectionHeading } from '@/components/invitation/section-heading';
import { Snow, SnowToggle } from '@/components/invitation/snow';

export default function InvitationPage() {
  const date = formatDate(event.startsAt, event.timeZone);
  const deadline = formatDate(event.responseDeadline, event.timeZone);

  return (
    <>
      <Cover
        eventName={event.name}
        host={event.host}
        logo={event.logo}
        musicSrc={event.music?.src}
      />
      <Snow />

      <main className="mx-auto flex max-w-xl flex-col gap-24 px-5 pt-10 pb-16">
        <section
          aria-labelledby="event-name"
          data-hero
          className="rounded-sm bg-foreground px-6 py-12 text-center text-background shadow-[0_30px_80px_-30px_rgb(0_0_0/0.7)] sm:px-10"
        >
          <Image
            src={event.logo}
            alt={event.host}
            className="mx-auto size-14"
            priority
          />
          <h1
            id="event-name"
            className="mt-6 font-display text-4xl leading-[1.1] text-balance sm:text-5xl"
          >
            {event.name}
          </h1>
          <p className="mt-4 font-display text-xl italic">{event.tagline}</p>
          <div className="mx-auto my-8 h-px w-16 bg-[color-mix(in_oklab,var(--primary),black_20%)]" />
          <p className="text-lg">{date}</p>
          <p className="text-lg">{formatTimeRange(event)}</p>
          <p className="mt-1">{event.venue.name}</p>
        </section>

        <p className="mx-auto max-w-prose text-center font-display text-xl leading-relaxed text-foreground/90">
          {event.welcome}
        </p>

        <section aria-labelledby="when" className="reveal">
          <SectionHeading id="when">When</SectionHeading>
          <div className="flex flex-col items-center gap-8 text-center">
            <div>
              <p className="font-display text-2xl">{date}</p>
              <p className="text-muted-foreground">{formatTimeRange(event)}</p>
            </div>
            <Countdown startsAt={event.startsAt} endsAt={event.endsAt} />
            <div className="flex flex-wrap justify-center gap-3">
              {/* * buttonVariants on a plain anchor keeps link semantics. Button with render={<a />} would announce these as buttons. */}
              <a
                href={googleCalendarUrl(event)}
                target="_blank"
                rel="noreferrer"
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                <CalendarPlus data-icon="inline-start" aria-hidden />
                Add to Google Calendar
              </a>
              {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- a file download, not a page */}
              <a
                href="/event.ics"
                download
                className={buttonVariants({ variant: 'outline', size: 'lg' })}
              >
                <CalendarPlus data-icon="inline-start" aria-hidden />
                Add to Apple or Outlook
              </a>
            </div>
          </div>
        </section>

        <section aria-labelledby="agenda" className="reveal">
          <SectionHeading id="agenda">Agenda</SectionHeading>
          <ol className="agenda relative mx-auto max-w-md border-l border-primary/40 pl-8">
            {event.agenda.map(item => (
              <li
                key={item.time + item.title}
                className="relative pb-8 last:pb-0"
              >
                <span
                  aria-hidden
                  className="agenda-dot absolute top-2 -left-[2.3rem] size-2.5 rounded-full bg-primary"
                />
                <p className="text-sm tabular-nums text-primary">{item.time}</p>
                <p className="font-display text-xl">{item.title}</p>
                {item.detail && (
                  <p className="text-muted-foreground">{item.detail}</p>
                )}
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="venue" className="reveal text-center">
          <SectionHeading id="venue">Venue</SectionHeading>
          <p className="font-display text-2xl">{event.venue.name}</p>
          <p className="mt-1 text-muted-foreground">{event.venue.address}</p>
          <a
            href={event.venue.mapUrl}
            target="_blank"
            rel="noreferrer"
            className={buttonVariants({
              variant: 'outline',
              size: 'lg',
              className: 'mt-6',
            })}
          >
            <MapPin data-icon="inline-start" aria-hidden />
            Open in Google Maps
          </a>
        </section>

        <section aria-labelledby="dress-code" className="reveal text-center">
          <SectionHeading id="dress-code">Dress code</SectionHeading>
          <p className="font-display text-2xl">{event.dressCode.title}</p>
          <ul
            className="mt-6 flex justify-center gap-4"
            aria-label="Suggested colors"
          >
            {event.dressCode.colors.map(color => (
              <li key={color.name} className="flex flex-col items-center gap-2">
                <span
                  className="size-10 rounded-full ring-1 ring-foreground/30"
                  style={{ backgroundColor: color.hex }}
                />
                <span className="text-sm text-muted-foreground">
                  {color.name}
                </span>
              </li>
            ))}
          </ul>
          <ul className="mx-auto mt-8 flex max-w-sm flex-col gap-2 text-foreground/90">
            {event.dressCode.guidance.map(line => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </section>

        <section
          aria-labelledby="response"
          className="reveal rounded-2xl border border-primary/25 bg-card px-5 py-10 sm:px-8"
        >
          <SectionHeading id="response">Will you join us?</SectionHeading>
          <p className="-mt-4 mb-8 text-center text-muted-foreground">
            Please reply by {deadline}.
          </p>
          <Suspense
            fallback={
              <p className="text-center text-muted-foreground">
                Loading the guest list…
              </p>
            }
          >
            <ResponseSection />
          </Suspense>
        </section>
      </main>

      <footer className="flex flex-col items-center gap-2 px-5 pb-12 text-center text-sm text-muted-foreground">
        <SnowToggle />
        {event.demo && (
          <p>
            This is a demo event. See the host view at{' '}
            <Link
              href="/host"
              className="text-primary underline underline-offset-4"
            >
              /host
            </Link>{' '}
            with the password{' '}
            <code className="text-foreground">{event.demo.hostPassword}</code>.
          </p>
        )}
        {event.credit && (
          <p>
            Made by{' '}
            <a
              href={event.credit.url}
              className="text-primary underline underline-offset-4"
            >
              {event.credit.name}
            </a>
          </p>
        )}
      </footer>
    </>
  );
}
