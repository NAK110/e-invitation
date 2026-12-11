import type { Metadata } from 'next';
import type { CSSProperties } from 'react';
import { Bodoni_Moda, Kantumruy_Pro } from 'next/font/google';
import { Toaster } from '@/components/ui/toast';
import { event } from '@/content/event';
import { cn } from '@/lib/utils';
import './globals.css';

const display = Bodoni_Moda({
  variable: '--font-display',
  subsets: ['latin'],
  style: ['normal', 'italic'],
});

const body = Kantumruy_Pro({
  variable: '--font-body',
  subsets: ['latin', 'khmer'],
});

// * Chat apps need absolute URLs for the preview image. Vercel sets VERCEL_PROJECT_PRODUCTION_URL on every deployment.
const siteUrl =
  process.env.SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : 'http://localhost:3000');

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: event.name,
  description: `${event.tagline}. You're invited by ${event.host}.`,
};

// * globals.css derives the remaining shadcn color roles from these six.
const themeVars = {
  '--background': event.colors.background,
  '--card': event.colors.surface,
  '--primary': event.colors.accent,
  '--foreground': event.colors.text,
  '--muted-foreground': event.colors.muted,
  '--destructive': event.colors.danger,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang="en"
      style={themeVars}
      className={cn('dark antialiased', display.variable, body.variable)}
    >
      <body className="min-h-dvh">
        {children}
        <Toaster />
      </body>
    </html>
  );
}
