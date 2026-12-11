import { describe, expect, it } from 'vitest';
import { responseSchema } from './response-schema';

const guestId = '7d0f7f4e-0c55-4c1c-9d3f-1a0c7f0a1b2c';

describe('responseSchema', () => {
  it('accepts a listed guest and turns empty optional fields into undefined', () => {
    const result = responseSchema.parse({
      guestId,
      attending: 'yes',
      dietaryNote: '  ',
      wish: '',
    });
    expect(result).toEqual({
      guestId,
      attending: 'yes',
      dietaryNote: undefined,
      wish: undefined,
    });
  });

  it('accepts a walk-in name', () => {
    expect(
      responseSchema.safeParse({ walkInName: 'Sok Dara', attending: 'no' })
        .success
    ).toBe(true);
  });

  it('rejects a response with no name', () => {
    expect(responseSchema.safeParse({ attending: 'yes' }).success).toBe(false);
  });

  it('rejects a response with both a listed guest and a walk-in name', () => {
    expect(
      responseSchema.safeParse({
        guestId,
        walkInName: 'Sok Dara',
        attending: 'yes',
      }).success
    ).toBe(false);
  });

  it('reports a missing name and a missing answer together', () => {
    const result = responseSchema.safeParse({});
    const paths = result.error?.issues.map(issue => issue.path.join('.'));
    expect(paths).toEqual(expect.arrayContaining(['attending', 'guestId']));
  });

  it('rejects a missing attendance answer', () => {
    expect(responseSchema.safeParse({ guestId }).success).toBe(false);
  });
});
