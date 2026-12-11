import type { EventContent } from '@/lib/event';
import logo from './logo.svg';

// * Everything event-specific lives in this folder. See docs/adr/0002-one-event-per-deployment.md.
export const event: EventContent = {
  name: 'Lumen Studio Year-End Party 2027',
  host: 'Lumen Studio',
  contact: 'events@lumenstudio.example',
  tagline: 'Light up the year together',
  welcome:
    'Twelve months of late nights, launches and shared lunches. Join us on the rooftop to close the year, thank each other and toast to the next one.',
  theme: {
    title: 'Light up the year together',
    description:
      'An evening to celebrate what we built in 2027 and the people who built it.',
  },
  startsAt: '2027-12-17T17:00:00+07:00',
  endsAt: '2027-12-17T22:00:00+07:00',
  responseDeadline: '2027-12-13T23:59:00+07:00',
  timeZone: 'Asia/Phnom_Penh',
  venue: {
    name: 'The Lantern Rooftop',
    address: 'Sisowath Quay, Daun Penh, Phnom Penh',
    mapUrl: 'https://maps.google.com/?q=Sisowath+Quay+Phnom+Penh',
  },
  agenda: [
    { time: '5:00 PM', title: 'Arrival', detail: 'Welcome drinks and photos' },
    { time: '5:30 PM', title: 'Opening', detail: 'A word from the founders' },
    {
      time: '6:00 PM',
      title: 'Year in review',
      detail: 'The launches and milestones of 2027',
    },
    {
      time: '6:30 PM',
      title: 'Team game',
      detail: 'Mixed teams, one trophy',
    },
    {
      time: '7:30 PM',
      title: 'Dinner and karaoke',
      detail: 'Buffet dinner, the mic is open',
    },
    {
      time: '8:30 PM',
      title: 'Awards and lucky draw',
      detail: 'Bring a wrapped gift under $10 for the exchange',
    },
    {
      time: '9:30 PM',
      title: 'Group photo and closing',
      detail: 'One last photo before we head home',
    },
  ],
  dressCode: {
    title: 'Smart festive',
    guidance: [
      'Neat clothes that suit a rooftop restaurant',
      'Festive accessories are welcome but optional',
      'Skip sportswear and flip-flops',
    ],
    colors: [
      { name: 'Red', hex: '#b3261e' },
      { name: 'Green', hex: '#1f5c3d' },
      { name: 'White', hex: '#f5f1e8' },
      { name: 'Gold', hex: '#d9b45a' },
      { name: 'Black', hex: '#111111' },
    ],
  },
  colors: {
    background: '#0c1526',
    surface: '#14213a',
    accent: '#d9b45a',
    text: '#f5f1e8',
    muted: '#a8b2c6',
    danger: '#f2a7a0',
  },
  logo,
  credit: { name: 'NAK110', url: 'https://github.com/NAK110' },
  demo: { hostPassword: 'lumen-demo' },
};
