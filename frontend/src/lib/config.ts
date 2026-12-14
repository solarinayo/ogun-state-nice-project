/** Same-origin `/api` on Vercel; separate API process locally. */
export const API_URL =
  process.env.NEXT_PUBLIC_API_URL ??
  (process.env.NODE_ENV === 'production' ? '/api' : 'http://localhost:4000/api');
export const TOKEN_KEY = 'nice_token';
