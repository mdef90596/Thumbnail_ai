require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const channelRoutes = require('./src/routes/channelRoutes');
const thumbnailRoutes = require('./src/routes/thumbnailRoutes');

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.get('/', (_req, res) => res.send('Thumbnail Reel API is running'));
app.use('/api/channel', channelRoutes);
app.use('/api/thumbnail', thumbnailRoutes);

const PORT = process.env.PORT || 5001;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
