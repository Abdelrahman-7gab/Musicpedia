// Shared HTTP helpers: which sites may call the API, CORS headers and small response builders.

export const ALLOWED_ORIGINS = new Set([
  'https://musicpedia.abdelrahman-hegab.com',
  'http://localhost:4200',
]);

/** The request's Origin when it is one of ours, otherwise null. */
export const allowedOrigin = (request) => {
  const origin = request.headers.get('Origin');
  return origin && ALLOWED_ORIGINS.has(origin) ? origin : null;
};

/** CORS headers for an allowed origin. Other origins get none, so browsers block them. */
export const corsHeaders = (origin) =>
  origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : { Vary: 'Origin' };

export const preflightHeaders = (origin) => ({
  ...corsHeaders(origin),
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400',
});

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

export const json = (data, status = 200, headers = {}) =>
  Response.json(data, { status, headers: { ...SECURITY_HEADERS, ...headers } });

export const text = (body, status, headers = {}) =>
  new Response(body, {
    status,
    headers: { 'Content-Type': 'text/plain;charset=UTF-8', ...SECURITY_HEADERS, ...headers },
  });

/** Copies a response and adds headers to it (used to add CORS after a handler ran). */
export const withHeaders = (response, headers) => {
  const copy = new Response(response.body, response);
  for (const [name, value] of Object.entries(headers)) copy.headers.set(name, value);
  return copy;
};

/**
 * Lyrics endpoints only answer pages that are really on our site: the Referer has to start with
 * the allowed origin, and a browser's Sec-Fetch-Site must not say the call came from another site.
 */
export const isTrustedBrowserRequest = (request, origin) => {
  const referer = request.headers.get('Referer');
  const fetchSite = request.headers.get('Sec-Fetch-Site');

  if (!origin || !referer?.startsWith(`${origin}/`)) return false;
  if (fetchSite && fetchSite !== 'same-origin' && fetchSite !== 'same-site') return false;
  return true;
};
