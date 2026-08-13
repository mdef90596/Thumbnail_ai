const axios = require('axios');

const YOUTUBE_API_BASE = 'https://www.googleapis.com/youtube/v3';
const MAX_VIDEOS = 500; // safety cap so a huge channel can't hang the request forever

function apiKey() {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new Error('Server is missing YOUTUBE_API_KEY - add it to backend/.env');
  return key;
}

// A channel URL can look like a lot of things. Figure out what we were handed.
function parseInput(raw) {
  const trimmed = raw.trim();

  try {
    const url = new URL(trimmed.startsWith('http') ? trimmed : `https://${trimmed}`);
    const parts = url.pathname.split('/').filter(Boolean);

    if (parts[0] === 'channel' && parts[1]) return { type: 'id', value: parts[1] };
    if (parts[0] === 'c' && parts[1]) return { type: 'custom', value: parts[1] };
    if (parts[0] === 'user' && parts[1]) return { type: 'username', value: parts[1] };
    if (parts[0]?.startsWith('@')) return { type: 'handle', value: parts[0].slice(1) };
    if (parts[0]) return { type: 'custom', value: parts[0].replace('@', '') };
  } catch {
    // Not a URL at all - treat the raw text as a handle or channel ID
    if (trimmed.startsWith('@')) return { type: 'handle', value: trimmed.slice(1) };
    if (/^UC[\w-]{22}$/.test(trimmed)) return { type: 'id', value: trimmed };
    return { type: 'custom', value: trimmed };
  }

  throw new Error('Could not parse that as a channel URL');
}

async function resolveChannelId(rawInput) {
  const identifier = parseInput(rawInput);
  const key = apiKey();

  if (identifier.type === 'id') return identifier.value;

  if (identifier.type === 'handle' || identifier.type === 'custom') {
    const { data } = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
      params: { part: 'id', forHandle: identifier.value, key },
    });
    if (data.items?.length) return data.items[0].id;
  }

  if (identifier.type === 'username') {
    const { data } = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
      params: { part: 'id', forUsername: identifier.value, key },
    });
    if (data.items?.length) return data.items[0].id;
  }

  // Last resort: search by name and take the top hit
  const { data: search } = await axios.get(`${YOUTUBE_API_BASE}/search`, {
    params: { part: 'snippet', q: identifier.value, type: 'channel', maxResults: 1, key },
  });
  const hit = search.items?.[0];
  if (hit) return hit.snippet.channelId;

  throw new Error('No channel matches that URL');
}

async function getChannelDetails(channelId) {
  const key = apiKey();
  const { data } = await axios.get(`${YOUTUBE_API_BASE}/channels`, {
    params: { part: 'snippet,contentDetails,statistics', id: channelId, key },
  });

  const item = data.items?.[0];
  if (!item) throw new Error('Channel not found');

  return {
    title: item.snippet.title,
    thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url,
    videoCount: Number(item.statistics?.videoCount || 0),
    uploadsPlaylistId: item.contentDetails.relatedPlaylists.uploads,
  };
}

async function getAllVideos(uploadsPlaylistId) {
  const key = apiKey();
  const videos = [];
  let pageToken;

  do {
    const { data } = await axios.get(`${YOUTUBE_API_BASE}/playlistItems`, {
      params: {
        part: 'snippet',
        playlistId: uploadsPlaylistId,
        maxResults: 50,
        pageToken,
        key,
      },
    });

    for (const item of data.items) {
      const { snippet } = item;
      if (!snippet || snippet.title === 'Private video' || snippet.title === 'Deleted video') continue;

      videos.push({
        videoId: snippet.resourceId.videoId,
        title: snippet.title,
        publishedAt: snippet.publishedAt,
        thumbnail:
          snippet.thumbnails?.high?.url ||
          snippet.thumbnails?.medium?.url ||
          snippet.thumbnails?.default?.url,
      });
    }

    pageToken = data.nextPageToken;
  } while (pageToken && videos.length < MAX_VIDEOS);

  return videos.slice(0, MAX_VIDEOS);
}

module.exports = { resolveChannelId, getChannelDetails, getAllVideos, MAX_VIDEOS };
