const express = require('express');
const { fetchChannelThumbnails, getHistory } = require('../controllers/channelController');

const router = express.Router();

router.post('/', fetchChannelThumbnails);
router.get('/history', getHistory);

module.exports = router;
