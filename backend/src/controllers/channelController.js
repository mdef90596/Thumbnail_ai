const mongoose = require('mongoose');
const Channel = require('../models/Channel');
const { resolveChannelId, getChannelDetails, getAllVideos } = require('../services/youtubeService');

const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

function dbConnected() {
  return mongoose.connection.readyState === 1;
}

async function fetchChannelThumbnails(req, res) {
  const { url } = req.body;
  if (!url || !url.trim()) {
    return res.status(400).json({ error: 'Paste a channel URL first' });
  }

  try {
    const channelId = await resolveChannelId(url);

    if (dbConnected()) {
      const cached = await Channel.findOne({ channelId });
      if (cached && Date.now() - cached.fetchedAt.getTime() < CACHE_TTL_MS) {
        return res.json({ ...cached.toObject(), cached: true });
      }
    }

    const details = await getChannelDetails(channelId);
    const videos = await getAllVideos(details.uploadsPlaylistId);

    const result = {
      channelId,
      channelTitle: details.title,
      channelThumbnail: details.thumbnail,
      inputUrl: url,
      videos,
      fetchedAt: new Date(),
    };

    if (dbConnected()) {
      await Channel.findOneAndUpdate({ channelId }, result, { upsert: true, new: true });
    }

    res.json({ ...result, cached: false });
  } catch (err) {
    const message = err.response?.data?.error?.message || err.message || 'Something went wrong';
    res.status(400).json({ error: message });
  }
}

async function getHistory(_req, res) {
  if (!dbConnected()) return res.json([]);

  const channels = await Channel.find({}, 'channelId channelTitle channelThumbnail fetchedAt')
    .sort({ fetchedAt: -1 })
    .limit(10);

  res.json(channels);
}

module.exports = { fetchChannelThumbnails, getHistory };
