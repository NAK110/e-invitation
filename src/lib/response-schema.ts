import { z } from 'zod';

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, `Keep it under ${max} characters`)
    .transform(value => value || undefined)
    .optional();

type NameFields = { guestId?: string; walkInName?: string };

// * Zod skips object refinements while any field is invalid. Running the name checks anyway shows every missing answer at once.
const always = () => true;

export const responseSchema = z
  .object({
    guestId: z.string().optional(),
    walkInName: z.string().trim().max(120).optional(),
    attending: z.enum(['yes', 'no'], {
      error: 'Let us know if you can come',
    }),
    dietaryNote: optionalText(300),
    wish: optionalText(1000),
  })
  .refine(
    (value: NameFields) => Boolean(value.guestId) !== Boolean(value.walkInName),
    {
      message: 'Pick your name from the list, or type it if it is missing',
      path: ['guestId'],
      when: always,
    }
  )
  .refine(
    (value: NameFields) =>
      !value.walkInName || value.walkInName.trim().length >= 2,
    { message: 'Type your full name', path: ['walkInName'], when: always }
  );

export type ResponseInput = z.input<typeof responseSchema>;
export type ResponseData = z.output<typeof responseSchema>;

export type SubmitResult =
  | {
      success: true;
      guest: { id: string; name: string };
      attending: boolean;
    }
  | { success: false; error: string };
