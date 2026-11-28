/** Parses "$29.99", "Item total: $29.99" or "Total: $32.39" into a number. */
export function parseMoney(text: string | null): number {
  const match = text?.match(/\$(\d+(?:\.\d{1,2})?)/);
  if (!match) throw new Error(`No dollar amount found in "${text}"`);
  return Number(match[1]);
}

/** Rounds to cents the way the storefront displays prices. */
export function toCents(value: number): number {
  return Math.round(value * 100) / 100;
}

export function sum(values: number[]): number {
  return toCents(values.reduce((total, v) => total + v, 0));
}
