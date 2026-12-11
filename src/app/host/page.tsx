import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Download } from 'lucide-react';
import { event } from '@/content/event';
import { isHost } from '@/lib/host-session';
import { listHostRows, summarize } from '@/lib/responses';
import { signOut } from './actions';
import { SignInForm } from './sign-in-form';
import { ResponsesTable } from './responses-table';
import { Button, buttonVariants } from '@/components/ui/button';

export const metadata: Metadata = {
  title: `Responses: ${event.name}`,
  robots: { index: false },
};

export default function HostPage() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="mb-10 font-display text-3xl">
        Responses for {event.name}
      </h1>
      <Suspense fallback={<p className="text-muted-foreground">Loading...</p>}>
        <HostView />
      </Suspense>
    </main>
  );
}

async function HostView() {
  if (!(await isHost())) return <SignInForm />;

  const rows = await listHostRows();
  const totals = summarize(rows);
  const stats: [string, number][] = [
    ['Attending', totals.attending],
    ['Not attending', totals.notAttending],
    ['No reply', totals.noReply],
    ['Walk-in names to review', totals.walkIns],
  ];

  return (
    <>
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {stats.map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col-reverse rounded-xl bg-card p-5"
          >
            <dt className="mt-1 text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-4xl tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex gap-3">
        {/* oxlint-disable-next-line nextjs/no-html-link-for-pages -- a file download, not a page */}
        <a
          href="/host/export"
          download
          className={buttonVariants({ size: 'lg' })}
        >
          <Download data-icon="inline-start" aria-hidden />
          Download CSV
        </a>
        <form action={signOut}>
          <Button type="submit" variant="outline" size="lg">
            Sign out
          </Button>
        </form>
      </div>

      <div className="mt-8">
        <ResponsesTable rows={rows} />
      </div>
    </>
  );
}
