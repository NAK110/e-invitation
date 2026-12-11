import 'server-only';
import { db } from '@/lib/db';
import { cleanName, nameKey } from '@/lib/names';
import type { ResponseData, SubmitResult } from '@/lib/response-schema';

export type GuestOption = { id: string; name: string };

export async function listGuests(): Promise<GuestOption[]> {
  return db.guest.findMany({
    where: { isWalkIn: false },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });
}

async function resolveGuest(data: ResponseData) {
  if (data.guestId) {
    return db.guest.findUnique({
      where: { id: data.guestId },
      select: { id: true, name: true },
    });
  }
  const name = cleanName(data.walkInName ?? '');
  // * A walk-in who types a name already on the guest list answers as that guest, so the count has no duplicates.
  return db.guest.upsert({
    where: { nameKey: nameKey(name) },
    update: {},
    create: { name, nameKey: nameKey(name), isWalkIn: true },
    select: { id: true, name: true },
  });
}

export async function saveResponse(data: ResponseData): Promise<SubmitResult> {
  const guest = await resolveGuest(data);
  if (!guest) {
    return {
      success: false,
      error: 'We could not find that name. Pick it again.',
    };
  }

  const attending = data.attending === 'yes';
  const fields = {
    attending,
    dietaryNote: attending ? (data.dietaryNote ?? null) : null,
    wish: data.wish ?? null,
  };
  await db.response.upsert({
    where: { guestId: guest.id },
    update: fields,
    create: { guestId: guest.id, ...fields },
  });

  return { success: true, guest, attending };
}

export type HostRow = {
  id: string;
  name: string;
  isWalkIn: boolean;
  attending: boolean | null;
  dietaryNote: string | null;
  wish: string | null;
  respondedAt: Date | null;
};

export async function listHostRows(): Promise<HostRow[]> {
  const guests = await db.guest.findMany({
    include: { response: true },
    orderBy: { name: 'asc' },
  });
  return guests.map(guest => ({
    id: guest.id,
    name: guest.name,
    isWalkIn: guest.isWalkIn,
    attending: guest.response?.attending ?? null,
    dietaryNote: guest.response?.dietaryNote ?? null,
    wish: guest.response?.wish ?? null,
    respondedAt: guest.response?.updatedAt ?? null,
  }));
}

export function summarize(rows: HostRow[]) {
  return {
    attending: rows.filter(row => row.attending === true).length,
    notAttending: rows.filter(row => row.attending === false).length,
    noReply: rows.filter(row => row.attending === null).length,
    walkIns: rows.filter(row => row.isWalkIn).length,
  };
}
