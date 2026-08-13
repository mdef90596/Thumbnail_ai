require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./src/config/db');
const channelRoutes = require('./src/routes/channelRoutes');

const app = express();

app.use(cors());
app.use(express.json());

connectDB();

app.get('/', (_req, res) => res.send('YouTube Thumbnail Gallery API is running'));
app.use('/api/channel', channelRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on http://localhost:${PORT}`));
