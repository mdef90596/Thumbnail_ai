const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema(
  {
    videoId: String,
    title: String,
    publishedAt: Date,
    thumbnail: String,
  },
  { _id: false }
);

const channelSchema = new mongoose.Schema({
  channelId: { type: String, required: true, unique: true },
  channelTitle: String,
  channelThumbnail: String,
  inputUrl: String,
  videos: [videoSchema],
  fetchedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Channel', channelSchema);
