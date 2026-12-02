# Musicpedia

Musicpedia is a website where you can search for tracks, albums and artists, listen to previews and
read song lyrics: [musicpedia.abdelrahman-hegab.com](https://musicpedia.abdelrahman-hegab.com/).

![image](https://user-images.githubusercontent.com/63824808/174686950-b281c772-57e6-4ce1-8ffc-17b3286a5fd7.png)

![image](https://user-images.githubusercontent.com/63824808/174687003-5674b58b-47e1-45ac-b3ea-3e547169053d.png)

## How it's built

- **Frontend** (this folder): Angular 22, standalone components and signals, zoneless. Hosted on
  Cloudflare Pages (project `musicpedia`). `public/_headers` sets the security headers (CSP etc.).
- **API** (`worker/`): a Cloudflare Worker (`deezer-proxy`, at `deezerproxy.abdelrahman-hegab.com`)
  that forwards a fixed set of Deezer API calls and scrapes lyrics from Genius. Lyrics need a
  short-lived token that only pages on the site can get.

```
src/app/
  core/       models (music.ts), Deezer API types and mappers, the API service, small signal stores
  cards/      one card per kind: track-card, album-card, artist-card (shared frame: src/styles/_card.scss)
  player/     audio-preview: play button + waveform (wavesurfer.js)
  layout/     navbar, footer, detail-layout (frame of the track/album/artist pages)
  search/     search-bar
  pages/      home, search, track, album, artist
```

## Working on it

Needs Node 22.22+ or 24.15+.

```bash
npm install
npm start           # http://localhost:4200, using the live API
npm test            # unit tests (Vitest)
npm run deploy      # build and upload to Cloudflare Pages (needs `wrangler login`)
```

The API:

```bash
cd worker
npm install
npm run dev         # local Worker on :8787 (put LYRICS_SESSION_SECRET in .dev.vars)
npm run deploy      # deploy the Worker
```

Secrets live in Cloudflare (`npx wrangler secret put GENIUS_ACCESS_TOKEN`, `LYRICS_SESSION_SECRET`),
never in the repo. Lyrics only work from the real site: the API refuses other origins.
