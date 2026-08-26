const axios = require('axios');

// Thumbnails live on i.ytimg.com, which sends no CORS headers - so a browser
// can't save one with <a download>. We stream it through the API instead, which
// also lets us fall back when a channel has no maxres version of a frame.
const QUALITY_CHAIN = ['maxresdefault', 'sddefault', 'hqdefault', 'mqdefault', 'default'];

function safeFilename(name, videoId) {
  const base = (name || videoId)
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 60);
  return `${base || videoId}-${videoId}.jpg`;
}

async function downloadThumbnail(req, res) {
  const { videoId } = req.params;
  if (!/^[\w-]{11}$/.test(videoId || '')) {
    return res.status(400).json({ error: 'That is not a valid video id' });
  }

  const requested = String(req.query.quality || 'maxresdefault');
  const start = QUALITY_CHAIN.indexOf(requested);
  const chain = start === -1 ? QUALITY_CHAIN : QUALITY_CHAIN.slice(start);

  for (const quality of chain) {
    try {
      const response = await axios.get(`https://i.ytimg.com/vi/${videoId}/${quality}.jpg`, {
        responseType: 'stream',
        timeout: 10000,
      });

      // YouTube answers a missing size with a 120x90 grey placeholder rather than
      // a 404, so anything suspiciously small means "try the next size down".
      const size = Number(response.headers['content-length'] || 0);
      if (size > 0 && size < 2000) {
        response.data.destroy();
        continue;
      }

      res.setHeader('Content-Type', 'image/jpeg');
      res.setHeader('X-Thumbnail-Quality', quality);
      if (req.query.download !== 'false') {
        res.setHeader(
          'Content-Disposition',
          `attachment; filename="${safeFilename(req.query.name, videoId)}"`
        );
      }
      return response.data.pipe(res);
    } catch {
      // fall through to the next quality
    }
  }

  res.status(404).json({ error: 'No thumbnail available for that video' });
}

module.exports = { downloadThumbnail };
