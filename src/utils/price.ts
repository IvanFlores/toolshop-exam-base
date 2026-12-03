/** "$12.01" | "12.01" -> 12.01 */
export function parsePrice(text: string | null): number {
  const value = Number((text ?? '').replace(/[^0-9.]/g, ''));
  if (Number.isNaN(value) || value <= 0) {
    throw new Error(`Cannot parse a price from "${text}"`);
  }
  return value;
}

/** 12.01 -> "$12.01" (format used on the cards and in the cart) */
export function formatPrice(value: number): string {
  return `$${value.toFixed(2)}`;
}
