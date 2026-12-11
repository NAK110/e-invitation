'use client';

import { useSyncExternalStore } from 'react';

type CountdownProps = { startsAt: string; endsAt: string };

type Parts = { days: number; hours: number; minutes: number; seconds: number };

function subscribeToClock(onTick: () => void) {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}

// * Whole seconds keep the snapshot stable between ticks. The server snapshot is null so the first client render matches the HTML.
function useNow(): number | null {
  return useSyncExternalStore(
    subscribeToClock,
    () => Math.floor(Date.now() / 1000) * 1000,
    () => null
  );
}

function partsUntil(target: number, now: number): Parts {
  const total = Math.max(0, Math.floor((target - now) / 1000));
  return {
    days: Math.floor(total / 86400),
    hours: Math.floor((total % 86400) / 3600),
    minutes: Math.floor((total % 3600) / 60),
    seconds: total % 60,
  };
}

type Forms = { one: string; other: string };

const UNITS: [keyof Parts, Forms][] = [
  ['days', { one: 'day', other: 'days' }],
  ['hours', { one: 'hour', other: 'hours' }],
  ['minutes', { one: 'minute', other: 'minutes' }],
  ['seconds', { one: 'second', other: 'seconds' }],
];

const plural = new Intl.PluralRules('en-US');

function unitLabel(forms: Forms, count: number | undefined): string {
  return count !== undefined && plural.select(count) === 'one'
    ? forms.one
    : forms.other;
}

export function Countdown({ startsAt, endsAt }: CountdownProps) {
  const now = useNow();
  const start = new Date(startsAt).getTime();
  const end = new Date(endsAt).getTime();

  if (now !== null && now >= end) {
    return (
      <p className="text-muted-foreground">
        Thank you for celebrating with us.
      </p>
    );
  }
  if (now !== null && now >= start) {
    return <p className="text-primary">The party has started.</p>;
  }

  const parts = now === null ? null : partsUntil(start, now);

  return (
    <dl className="grid grid-cols-4 gap-2" aria-label="Time until the party">
      {UNITS.map(([key, forms]) => (
        <div key={key} className="flex flex-col-reverse items-center">
          <dt className="text-sm text-muted-foreground">
            {unitLabel(forms, parts?.[key])}
          </dt>
          <dd className="font-display text-4xl text-foreground tabular-nums">
            {parts ? String(parts[key]).padStart(2, '0') : '—'}
          </dd>
        </div>
      ))}
    </dl>
  );
}
