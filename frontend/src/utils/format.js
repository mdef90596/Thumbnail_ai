export function compactNumber(value) {
  const n = Number(value || 0);
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  return String(n);
}

export function fullNumber(value) {
  return Number(value || 0).toLocaleString();
}

// YouTube reports length as an ISO 8601 duration, e.g. PT1H2M10S
export function durationSeconds(iso) {
  if (!iso) return 0;
  const match = /^P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!match) return 0;
  const [, d, h, m, s] = match.map((v) => Number(v || 0));
  return d * 86400 + h * 3600 + m * 60 + s;
}

export function formatDuration(iso) {
  const total = durationSeconds(iso);
  if (!total) return '—';
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return h ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

export function formatDate(value) {
  if (!value) return '—';
  return new Date(value).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function daysOld(value) {
  if (!value) return 0;
  return Math.max(1, Math.round((Date.now() - new Date(value).getTime()) / 86_400_000));
}

// Views per day since upload - the fairest way to line up a video from last week
// against one from three years ago.
export function viewsPerDay(video) {
  return Math.round(Number(video.viewCount || 0) / daysOld(video.publishedAt));
}

// Likes as a share of views. Anything over ~4% is unusually strong.
export function engagementRate(video) {
  const views = Number(video.viewCount || 0);
  if (!views) return 0;
  return (Number(video.likeCount || 0) / views) * 100;
}

export function isShort(video) {
  const secs = durationSeconds(video.duration);
  return secs > 0 && secs <= 60;
}
