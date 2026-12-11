import { describe, expect, it } from 'vitest';
import { toCsv } from './csv';

describe('toCsv', () => {
  it('quotes cells with commas, quotes and line breaks', () => {
    expect(toCsv([['a,b', 'say "hi"', 'two\nlines']])).toBe(
      '"a,b","say ""hi""","two\nlines"\r\n'
    );
  });

  it('neutralizes cells that a spreadsheet would run as a formula', () => {
    expect(toCsv([['=HYPERLINK("x")', '+1', '-1', '@SUM']])).toBe(
      `"'=HYPERLINK(""x"")",'+1,'-1,'@SUM\r\n`
    );
  });

  it('writes null as an empty cell', () => {
    expect(toCsv([['Dara', null, true]])).toBe('Dara,,true\r\n');
  });
});
