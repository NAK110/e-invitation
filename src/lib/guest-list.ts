import { db } from '@/lib/db';
import { cleanName, nameKey } from '@/lib/names';

export async function syncGuestList(names: string[]): Promise<number> {
  const guests = names.map(name => ({
    name: cleanName(name),
    nameKey: nameKey(name),
  }));
  const { count } = await db.guest.createMany({
    data: guests,
    skipDuplicates: true,
  });
  return count;
}

export async function resetDemoData(names: string[]): Promise<void> {
  await db.$transaction([
    db.response.deleteMany(),
    db.guest.deleteMany({ where: { isWalkIn: true } }),
  ]);
  await syncGuestList(names);
}
