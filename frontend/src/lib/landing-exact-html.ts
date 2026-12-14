import fs from 'node:fs';
import path from 'node:path';

let cachedParts: { mtimeMs: number; beforeFooter: string; footer: string } | null = null;

/** Body markup from `public/ogun-nice-landing/index.html` (reference prototype). */
function normalizeLandingBody(inner: string): string {
  return inner
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\bsrc="images\//g, 'src="/ogun-nice-landing/images/');
}

export function getLandingExactBodyHtml(): string {
  const { beforeFooter, footer } = getLandingExactParts();
  return beforeFooter + footer;
}

/** Split so React sections can sit above the static footer. */
export function getLandingExactParts(): { beforeFooter: string; footer: string } {
  const indexPath = path.join(process.cwd(), 'public/ogun-nice-landing/index.html');
  const { mtimeMs } = fs.statSync(indexPath);
  if (cachedParts && cachedParts.mtimeMs === mtimeMs) {
    return { beforeFooter: cachedParts.beforeFooter, footer: cachedParts.footer };
  }
  const raw = fs.readFileSync(indexPath, 'utf8');
  const inner = raw.match(/<body[^>]*>([\s\S]*?)<\/body>/i)?.[1] ?? '';
  const body = normalizeLandingBody(inner);
  const footerAt = body.indexOf('<footer');
  const parts =
    footerAt < 0
      ? { beforeFooter: body, footer: '' }
      : { beforeFooter: body.slice(0, footerAt), footer: body.slice(footerAt) };
  cachedParts = { mtimeMs, ...parts };
  return parts;
}