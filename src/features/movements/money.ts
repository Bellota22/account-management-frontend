const soles = new Intl.NumberFormat("es-PE", {
  style: "currency",
  currency: "PEN",
});
export const formatSoles = (cents: number) => soles.format(cents / 100);
export function parseCents(value: string) {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(value.trim());
  if (!match) return null;
  const cents = Number(match[1] + (match[2] ?? "").padEnd(2, "0"));
  return Number.isSafeInteger(cents) && cents > 0 ? cents : null;
}
