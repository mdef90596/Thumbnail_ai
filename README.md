# Thumbnail Reel

Paste a YouTube channel URL, get every one of its video thumbnails laid out contact-sheet style —
with the numbers behind each one, a side-by-side compare bench, and a personal library of folders
to save, annotate and download the ones worth studying.

MERN stack: **M**ongoDB (optional caching) · **E**xpress · **R**eact (Vite) · **N**ode.

```
youtube-thumbnail-gallery/
├── backend/     Express API — resolves a channel URL, pulls its videos from YouTube
└── frontend/    React app — explore grid, compare bench, library
```

## What it does

**Explore** — paste a channel URL (`youtube.com/@handle`, `/channel/UC…`, `/c/Name`, `/user/Name`, or
just a bare handle) and every thumbnail comes back with views, likes, like rate, views/day, length and
publish date on the card. Filter by title, split Shorts from long-form, and sort by newest, most
views, views per day, most likes or best like rate. Anything above 1.5× the channel's median views is
flagged `outlier`.

**Compare** — put any two thumbnails side by side, from the same channel or from your library. Preview
them at the real widths YouTube renders at (Full / Feed / Sidebar / Mobile) and stress-test them with
grayscale, squint (blur) and high-contrast lenses — most thumbnails fall apart at sidebar size, not at
the size they were designed in. A table underneath lines up views, views/day, likes, like rate,
comments, title length and title word count, marking the winner on each row.

**Library** — make folders ("Faces", "Big text", "Rivals"), save thumbnails into them, write a study
note on each, and download individual JPGs or the whole folder at once. The library lives in your
browser's `localStorage` — it's personal to that browser and never leaves the machine.

## How it works

1. The backend resolves the URL to a channel ID via the **YouTube Data API v3**, finds the channel's
   "uploads" playlist, and pages through it (50 at a time) to collect every video's thumbnail and
   title — capped at 500 videos so one request can't run forever.
2. It then batches those video IDs back through the `videos` endpoint (also 50 at a time) to pick up
   view/like/comment counts and durations, which the playlist endpoint doesn't return.
3. Downloads are streamed through `GET /api/thumbnail/:videoId`. Thumbnails are hosted on a Google
   domain that sends no CORS headers, so a browser can't save one directly; the API fetches the
   highest resolution that actually exists (maxres → sd → hq → mq) and hands it back as an attachment.
4. If `MONGODB_URI` is set, results are cached for an hour so re-searching the same channel is instant
   and doesn't burn API quota. Without Mongo, the app still works — it just re-fetches every time.

## Prerequisites

- Node.js 18+
- A **YouTube Data API v3 key** (free): create a project in the
  [Google Cloud Console](https://console.cloud.google.com/), enable "YouTube Data API v3" under
  APIs & Services, then create an API key under Credentials.
- MongoDB — optional. A local install or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
  both work. Skip it and the app runs fine without caching.

## Setup

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# then edit .env and fill in YOUTUBE_API_KEY (and MONGODB_URI if you're using it)
npm run dev
```

Runs on the port in `backend/.env` (`PORT`, default `5001`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api` to `http://localhost:5001`, so start the backend
first. If you changed `PORT` in `backend/.env`, point the proxy at it with
`VITE_API_TARGET=http://localhost:<port> npm run dev`.

Open `http://localhost:5173`, paste a channel URL, and go.

## Notes & limits

- The YouTube Data API's free daily quota is 10,000 units. A search costs roughly
  `2 + 2 × (videos / 50)` units uncached — one page of the uploads playlist plus one stats lookup per
  50 videos. Plenty for personal use; a high-traffic deployment would want its own quota planning.
- Video list is capped at 500 per channel (`MAX_VIDEOS` in `backend/src/services/youtubeService.js`) —
  raise it if you need more.
- Private and deleted videos are filtered out automatically.
- Library folders are stored per-browser in `localStorage`. Clearing site data clears the library, and
  it doesn't sync between machines.
- "Download all" fires one save per thumbnail, spaced 400ms apart; some browsers ask permission the
  first time a page saves several files in a row.
