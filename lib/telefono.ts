/** The phone as the Touris landing writes it (+39 351...): the sheet and the Desk WhatsApp button need the prefix. */
export function phone(v: unknown): string {
  const raw = String(v ?? "").trim();
  const digits = raw.replace(/\D/g, "");
  if (!digits) return "";
  if (raw.startsWith("+")) return "+" + digits.replace(/^(39)(?=\d{8,})/, "$1 ");
  if (digits.startsWith("00")) return phone("+" + digits.slice(2));
  if (/^39[03]\d{7,10}$/.test(digits)) return "+39 " + digits.slice(2);
  return "+39 " + digits;
}
