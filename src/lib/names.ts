export function cleanName(name: string): string {
  return name.trim().replace(/\s+/g, ' ');
}

export function nameKey(name: string): string {
  return cleanName(name).toLowerCase();
}
