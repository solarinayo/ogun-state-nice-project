const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function resolveCheckoutEmail(candidate, fallbackName = 'customer') {
  const trimmed = String(candidate ?? '').trim();
  if (EMAIL_RE.test(trimmed)) return trimmed;
  const slug = String(fallbackName)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 40);
  const local = slug && slug.length >= 2 ? slug : 'customer';
  return `${local}@nice.demo`;
}

module.exports = { EMAIL_RE, resolveCheckoutEmail };