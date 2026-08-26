const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema(
  {
    videoId: String,
    title: String,
    publishedAt: Date,
    thumbnail: String,
    viewCount: Number,
    likeCount: Number,
    commentCount: Number,
    duration: String,
    tags: [String],
  },
  { _id: false }
);

const channelSchema = new mongoose.Schema({
  channelId: { type: String, required: true, unique: true },
  channelTitle: String,
  channelHandle: String,
  channelThumbnail: String,
  channelDescription: String,
  subscriberCount: Number,
  totalViews: Number,
  videoCount: Number,
  inputUrl: String,
  videos: [videoSchema],
  // Bumped whenever the shape of a cached document changes, so old cache
  // entries are refetched instead of served back missing their stats.
  schemaVersion: { type: Number, default: 2 },
  fetchedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Channel', channelSchema);
