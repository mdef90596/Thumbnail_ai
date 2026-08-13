# Thumbnail Reel

Paste a YouTube channel URL, get every one of its video thumbnails laid out side by side, contact-sheet style.

MERN stack: **M**ongoDB (optional caching) · **E**xpress · **R**eact (Vite) · **N**ode.

```
youtube-thumbnail-gallery/
├── backend/     Express API — resolves a channel URL, pulls its videos from YouTube
└── frontend/    React app — search bar + thumbnail grid
```

## How it works

1. You paste a channel URL (`youtube.com/@handle`, `/channel/UC…`, `/c/Name`, or `/user/Name`).
2. The backend resolves it to a channel ID via the **YouTube Data API v3**, finds the channel's
   "uploads" playlist, and pages through it (50 at a time) to collect every video's thumbnail,
   title, and publish date — capped at 500 videos so one request can't run forever.
3. If `MONGODB_URI` is set, results are cached for an hour so re-searching the same channel is instant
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

Runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Runs on `http://localhost:5173` and proxies `/api` requests to the backend, so start the backend first.

Open `http://localhost:5173`, paste a channel URL, and go.

## Notes & limits

- The YouTube Data API's free daily quota is 10,000 units. Listing a channel's videos costs roughly
  `2 + (videos / 50)` units per uncached search — plenty for personal use, but a very high-traffic
  deployment would want its own quota planning.
- Video list is capped at 500 per channel (`MAX_VIDEOS` in `backend/src/services/youtubeService.js`) —
  raise it if you need more.
- Private and deleted videos are filtered out automatically.
