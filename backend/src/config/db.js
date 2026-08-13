const mongoose = require('mongoose');

// Caching is optional. If there's no MONGODB_URI, or the connection fails,
// the app keeps working -- it just fetches fresh from YouTube every time.
async function connectDB() {
  if (!process.env.MONGODB_URI) {
    console.log('No MONGODB_URI set - running without caching.');
    return;
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB connected.');
  } catch (err) {
    console.error('MongoDB connection failed:', err.message);
    console.log('Continuing without caching.');
  }
}

module.exports = connectDB;
