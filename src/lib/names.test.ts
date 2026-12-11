import { describe, expect, it } from 'vitest';
import { cleanName, nameKey } from './names';

describe('names', () => {
  it('collapses inner and outer whitespace', () => {
    expect(cleanName('  Sok   Dara ')).toBe('Sok Dara');
  });

  it('gives the same key regardless of case and spacing', () => {
    expect(nameKey('Sok  Dara')).toBe(nameKey(' sok dara'));
  });
});
