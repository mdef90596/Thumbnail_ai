import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

export async function fetchChannelThumbnails(url) {
  const { data } = await api.post('/channel', { url });
  return data;
}

export async function fetchHistory() {
  const { data } = await api.get('/channel/history');
  return data;
}

// Thumbnails are served from a Google domain that blocks cross-origin saves, so
// downloads go through our own API, which streams the file back as an attachment.
export function thumbnailDownloadUrl(video, quality = 'maxresdefault') {
  const name = encodeURIComponent(video.title || video.videoId);
  return `/api/thumbnail/${video.videoId}?quality=${quality}&name=${name}`;
}

export function downloadThumbnail(video, quality) {
  const link = document.createElement('a');
  link.href = thumbnailDownloadUrl(video, quality);
  link.download = '';
  document.body.appendChild(link);
  link.click();
  link.remove();
}

// Browsers throttle a burst of downloads, so space them out a little.
export async function downloadMany(videos, quality) {
  for (const video of videos) {
    downloadThumbnail(video, quality);
    await new Promise((resolve) => setTimeout(resolve, 400));
  }
}
