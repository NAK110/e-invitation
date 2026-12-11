import 'dotenv/config';
import { guestNames } from '../src/content/guests';
import { db } from '../src/lib/db';
import { syncGuestList } from '../src/lib/guest-list';

async function main() {
  const added = await syncGuestList(guestNames);
  console.log(`Guest list synced: ${added} new of ${guestNames.length}`);
}

main().finally(() => db.$disconnect());
