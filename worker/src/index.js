// Musicpedia API (Cloudflare Worker "deezer-proxy", served at deezerproxy.abdelrahman-hegab.com).
//
//   GET  /api/search?type=track|album|artist&query=…   Deezer search
//   GET  /api/view?type=track|album|artist&id=…        one Deezer item
//   GET  /api/albums?artistID=…                        an artist's albums
//   POST /api/lyrics/session                           short-lived token for the lyrics route
//   GET  /api/lyrics?artist=…&title=…                  lyrics scraped from Genius (token needed)
//
// Secrets (set with `wrangler secret put`): GENIUS_ACCESS_TOKEN, LYRICS_SESSION_SECRET.

import { handleArtistAlbums, handleSearch, handleView } from './deezer.js';
import { handleLyrics } from './lyrics.js';
import {
  allowedOrigin,
  corsHeaders,
  isTrustedBrowserRequest,
  json,
  preflightHeaders,
  text,
  withHeaders,
} from './http.js';
import {
  bearerToken,
  createSessionToken,
  SESSION_TTL_SECONDS,
  verifySessionToken,
} from './session.js';

const ROUTES = {
  '/api/search': { methods: ['GET'], handler: handleSearch },
  '/api/view': { methods: ['GET'], handler: handleView },
  '/api/albums': { methods: ['GET'], handler: handleArtistAlbums },
  '/api/lyrics/session': { methods: ['POST'], handler: lyricsSession, lyrics: true },
  '/api/lyrics': { methods: ['GET'], handler: lyrics, lyrics: true },
};

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const route = ROUTES[url.pathname];
    const origin = allowedOrigin(request);

    if (!route) return text('Not Found', 404);

    if (request.method === 'OPTIONS') {
      return origin ? new Response(null, { status: 204, headers: preflightHeaders(origin) }) : text('Forbidden', 403);
    }
    if (!route.methods.includes(request.method)) {
      return text('Method Not Allowed', 405, { Allow: route.methods.join(', '), ...corsHeaders(origin) });
    }
    // Lyrics cost a Genius API call and a page scrape, so only our own site may use them.
    if (route.lyrics && (!origin || !isTrustedBrowserRequest(request, origin))) {
      return text('Forbidden', 403, corsHeaders(origin));
    }

    try {
      const response = await route.handler(url, env, ctx, request, origin);
      return withHeaders(response, corsHeaders(origin));
    } catch (error) {
      console.error(`${url.pathname} failed: ${error?.message ?? error}`);
      return text('Something went wrong', 502, corsHeaders(origin));
    }
  },
};

async function lyricsSession(_url, env, _ctx, request, origin) {
  if (!env.LYRICS_SESSION_SECRET) {
    console.error('LYRICS_SESSION_SECRET is not set');
    return text('Lyrics are unavailable', 503);
  }
  const token = await createSessionToken(request, env.LYRICS_SESSION_SECRET, origin);
  return json({ token, expiresIn: SESSION_TTL_SECONDS }, 200, { 'Cache-Control': 'private, no-store' });
}

async function lyrics(url, env, _ctx, request, origin) {
  const valid = await verifySessionToken(bearerToken(request), request, env.LYRICS_SESSION_SECRET, origin);
  if (!valid) return text('Forbidden', 403);

  return handleLyrics(url, env);
}
