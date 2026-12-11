// * Spreadsheet apps run cells that start with these characters as formulas. Guests write the wish text, so prefix a quote to keep it inert.
// * See https://owasp.org/www-community/attacks/CSV_Injection
const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value: string | number | boolean | null): string {
  if (value === null) return '';
  let text = String(value);
  if (FORMULA_START.test(text)) text = `'${text}`;
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function toCsv(rows: (string | number | boolean | null)[][]): string {
  return rows.map(row => row.map(cell).join(',')).join('\r\n') + '\r\n';
}
