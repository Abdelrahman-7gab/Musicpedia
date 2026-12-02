// Read-only proxy for the few Deezer API calls the site makes. Only these shapes are forwarded:
//   /search/{track|album|artist}?q=…   /{track|album|artist}/{id}   /artist/{id}/albums
// Anything else is rejected before it reaches Deezer.

import { json } from './http.js';

const KINDS = new Set(['track', 'album', 'artist']);
const ID = /^[1-9]\d{0,14}$/;
const MAX_QUERY_LENGTH = 200;
const CACHE_SECONDS = 60 * 60;

export async function handleSearch(url, env, ctx) {
  const kind = url.searchParams.get('type');
  const query = (url.searchParams.get('query') ?? '').trim();

  if (!KINDS.has(kind) || !query || query.length > MAX_QUERY_LENGTH) {
    return json({ error: 'Invalid search' }, 400);
  }
  return deezer(env, ctx, `/search/${kind}`, { q: query });
}

export async function handleView(url, env, ctx) {
  const kind = url.searchParams.get('type');
  const id = url.searchParams.get('id') ?? '';

  if (!KINDS.has(kind) || !ID.test(id)) {
    return json({ error: 'Invalid item' }, 400);
  }
  return deezer(env, ctx, `/${kind}/${id}`);
}

export async function handleArtistAlbums(url, env, ctx) {
  const id = url.searchParams.get('artistID') ?? '';

  if (!ID.test(id)) {
    return json({ error: 'Invalid artist' }, 400);
  }
  return deezer(env, ctx, `/artist/${id}/albums`, { limit: '100' });
}

/**
 * Fetches one Deezer API path. Good answers are kept in Cloudflare's cache for an hour, so
 * popular searches don't hit Deezer again. Deezer reports errors (unknown id, quota) as
 * HTTP 200 with an `error` object; those become 404/502 here and are never cached.
 */
async function deezer(env, ctx, path, params = {}) {
  const target = new URL(path, env.DEEZER_API);
  for (const [name, value] of Object.entries(params)) target.searchParams.set(name, value);

  const cache = caches.default;
  const cacheKey = new Request(target.toString());
  const cached = await cache.match(cacheKey);
  if (cached) return cached;

  const upstream = await fetch(target, { headers: { Accept: 'application/json' } });
  if (!upstream.ok) {
    return json({ error: 'Music service unavailable' }, 502);
  }

  const data = await upstream.json();
  if (data?.error) {
    const notFound = data.error.code === 800;
    return json({ error: notFound ? 'Not found' : 'Music service unavailable' }, notFound ? 404 : 502);
  }

  const response = json(data, 200, { 'Cache-Control': `public, max-age=${CACHE_SECONDS}` });
  ctx.waitUntil(cache.put(cacheKey, response.clone()));
  return response;
}
