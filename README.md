# Word-Sync Transcript Player

Upload an audio file, transcribe it, and watch each word highlight in sync
as the audio plays — React frontend, Node/Express backend, AssemblyAI for
word-level timestamps.

## Structure

```
server/   Node + Express API (handles upload + transcription)
client/   React + Vite frontend
```

## 1. Backend setup

```bash
cd server
npm install
cp .env.example .env
```

Edit `.env`:
- `ASSEMBLYAI_API_KEY` — required. Get a free key at https://www.assemblyai.com/
- `UPLOAD_API_KEY` — optional but recommended before deploying anywhere
  public; if set, the client must send it in the `X-API-Key` header.
- `CLIENT_ORIGIN` — the frontend's URL, for CORS (defaults to
  `http://localhost:5173`).

Run it:

```bash
npm run dev
```

The API listens on `http://localhost:3000` by default, exposing:
- `POST /api/transcribe` — multipart form upload, field name `audio`
- `GET /api/health` — health check

## 2. Frontend setup

```bash
cd client
npm install
cp .env.example .env.local
```

Edit `.env.local`:
- `VITE_API_URL` — defaults to `http://localhost:3000/api`
- `VITE_UPLOAD_API_KEY` — set this to match the server's `UPLOAD_API_KEY`,
  if you set one.

Run it:

```bash
npm run dev
```

Open `http://localhost:5173`, upload an audio file, click **Transcribe**,
and press play.

## How the sync works

The backend returns word-level timestamps (`{ text, start, end }` in
milliseconds). The frontend's `useAudioSync` hook runs a
`requestAnimationFrame` loop while audio is playing, binary-searches the
word list for whichever word's time range contains the current playback
time, and re-renders only when the active word actually changes. Native
`timeupdate` events are too sparse (only a few times a second) for
word-level highlighting to look smooth, so `requestAnimationFrame` is used
instead.

## Before deploying publicly

- Set `UPLOAD_API_KEY` on the server and `VITE_UPLOAD_API_KEY` on the
  client — without it, anyone with your server URL can burn your
  AssemblyAI credits.
- Set `CLIENT_ORIGIN` to your real deployed frontend domain, not `*`.
- The in-memory cache (`server/src/cache.js`) resets on server restart;
  swap it for Redis or SQLite if you need it to persist.
- The rate limiter in `server/src/index.js` is a basic starting point
  (20 requests / 15 min per IP) — tune it to your expected traffic.
