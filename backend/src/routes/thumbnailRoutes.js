const express = require('express');
const { downloadThumbnail } = require('../controllers/thumbnailController');

const router = express.Router();

router.get('/:videoId', downloadThumbnail);

module.exports = router;
