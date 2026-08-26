import { useState } from 'react';
import SaveMenu from './SaveMenu';
import { downloadThumbnail } from '../services/api';
import {
  compactNumber,
  engagementRate,
  formatDate,
  formatDuration,
  isShort,
  viewsPerDay,
} from '../utils/format';

export default function ThumbnailCard({ video, index, library, comparing, onCompare, median }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const frameNumber = String(index + 1).padStart(3, '0');
  const savedIn = library.foldersHolding(video.videoId);
  const rate = engagementRate(video);
  const beatsMedian = median > 0 && video.viewCount > median * 1.5;

  return (
    <article className={`thumb-card${comparing ? ' is-comparing' : ''}`}>
      <div className="thumb-card__image">
        <img src={video.thumbnail} alt={video.title} loading="lazy" />
        <span className="thumb-card__frame mono">{frameNumber}</span>
        <span className="thumb-card__duration mono">
          {isShort(video) ? 'SHORT' : formatDuration(video.duration)}
        </span>
        {beatsMedian && (
          <span className="thumb-card__flag mono" title="More than 1.5x this channel's median views">
            outlier
          </span>
        )}

        <div className="thumb-card__hover">
          <button type="button" className="mono" onClick={() => onCompare(video)}>
            {comparing ? 'Selected' : 'Compare'}
          </button>
          <a
            className="mono"
            href={`https://www.youtube.com/watch?v=${video.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch
          </a>
        </div>
      </div>

      <div className="thumb-card__info">
        <p className="thumb-card__title" title={video.title}>
          {video.title}
        </p>

        <dl className="thumb-card__stats mono">
          <div>
            <dt>views</dt>
            <dd>{compactNumber(video.viewCount)}</dd>
          </div>
          <div>
            <dt>likes</dt>
            <dd>{compactNumber(video.likeCount)}</dd>
          </div>
          <div>
            <dt>like %</dt>
            <dd>{rate ? `${rate.toFixed(1)}%` : '—'}</dd>
          </div>
          <div>
            <dt>views/day</dt>
            <dd>{compactNumber(viewsPerDay(video))}</dd>
          </div>
        </dl>

        <div className="thumb-card__footer">
          <span className="thumb-card__date mono">{formatDate(video.publishedAt)}</span>

          <div className="thumb-card__actions">
            <div className="thumb-card__save">
              <button
                type="button"
                className={`icon-button mono${savedIn.length ? ' is-saved' : ''}`}
                onClick={() => setMenuOpen((open) => !open)}
                aria-expanded={menuOpen}
                title={savedIn.length ? `Saved in ${savedIn.map((f) => f.name).join(', ')}` : 'Save to a folder'}
              >
                {savedIn.length ? `★ ${savedIn.length}` : '☆ Save'}
              </button>
              {menuOpen && (
                <SaveMenu video={video} library={library} onClose={() => setMenuOpen(false)} />
              )}
            </div>

            <button
              type="button"
              className="icon-button mono"
              onClick={() => downloadThumbnail(video)}
              title="Download the full-size thumbnail"
            >
              ↓ JPG
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
