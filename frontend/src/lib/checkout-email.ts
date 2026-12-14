const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Paystack requires a valid email — never pass free-text names or empty strings. */
export function resolveCheckoutEmail(userEmail?: string | null, userName?: string) {
  const trimmed = userEmail?.trim();
  if (trimmed && EMAIL_RE.test(trimmed)) return trimmed;

  const slug = (userName ?? 'customer')
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 40);

  const local = slug && slug.length >= 2 ? slug : 'customer';
  return `${local}@nice.demo`;
}

export function isValidCheckoutEmail(value: string) {
  return EMAIL_RE.test(value.trim());
}