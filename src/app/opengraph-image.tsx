import { ImageResponse } from 'next/og';
import { event } from '@/content/event';
import { formatDate, formatTimeRange } from '@/lib/event-time';

export const alt = `Invitation to ${event.name}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// * Telegram and other chat apps show this image when the invitation link is shared.
export default function OpenGraphImage() {
  const { colors } = event;

  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: colors.background,
      }}
    >
      <div
        style={{
          width: 1040,
          height: 500,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: colors.text,
          color: colors.background,
          border: `6px solid ${colors.accent}`,
          padding: 48,
          textAlign: 'center',
        }}
      >
        <div style={{ fontSize: 30, color: colors.accent }}>
          {`You are invited by ${event.host}`}
        </div>
        <div style={{ fontSize: 76, marginTop: 24, lineHeight: 1.1 }}>
          {event.name}
        </div>
        <div style={{ fontSize: 34, marginTop: 36 }}>
          {`${formatDate(event.startsAt, event.timeZone)}, ${formatTimeRange(event)}`}
        </div>
        <div style={{ fontSize: 30, marginTop: 8 }}>{event.venue.name}</div>
      </div>
    </div>,
    size
  );
}
