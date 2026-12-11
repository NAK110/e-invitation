import type { StaticImageData } from 'next/image';

export type AgendaItem = {
  time: string;
  title: string;
  detail?: string;
};

export type EventContent = {
  name: string;
  host: string;
  // * Shown to guests once responses close, so they can still reach the host.
  contact: string;
  tagline: string;
  welcome: string;
  theme: { title: string; description: string };
  // * ISO 8601 with an explicit offset, so the moment is unambiguous wherever the server runs.
  startsAt: string;
  endsAt: string;
  responseDeadline: string;
  timeZone: string;
  venue: { name: string; address: string; mapUrl: string };
  agenda: AgendaItem[];
  dressCode: {
    title: string;
    guidance: string[];
    colors: { name: string; hex: string }[];
  };
  colors: {
    background: string;
    surface: string;
    accent: string;
    text: string;
    muted: string;
    danger: string;
  };
  logo: StaticImageData;
  music?: { src: string };
  credit?: { name: string; url: string };
  // * Present only on the portfolio demo. Prints the host password on the page and enables the nightly reset.
  demo?: { hostPassword: string };
};
