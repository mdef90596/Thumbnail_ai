import { useState } from 'react';
import { downloadThumbnail } from '../services/api';
import EmptyState from './EmptyState';
import {
  compactNumber,
  engagementRate,
  formatDate,
  formatDuration,
  fullNumber,
  viewsPerDay,
} from '../utils/format';

// Real widths a thumbnail actually gets rendered at on YouTube. Most thumbnails
// die at sidebar size, not at the size you designed them in.
const SIZES = [
  { id: 'full', label: 'Full', width: 520 },
  { id: 'feed', label: 'Feed', width: 360 },
  { id: 'sidebar', label: 'Sidebar', width: 168 },
  { id: 'mobile', label: 'Mobile', width: 260 },
];

const LENSES = [
  { id: 'none', label: 'Normal', filter: 'none' },
  { id: 'gray', label: 'Grayscale', filter: 'grayscale(1)' },
  { id: 'squint', label: 'Squint', filter: 'blur(3px)' },
  { id: 'contrast', label: 'Contrast', filter: 'grayscale(1) contrast(2.4)' },
];

const METRICS = [
  { key: 'views', label: 'Views', value: (v) => Number(v.viewCount || 0), higherWins: true },
  { key: 'velocity', label: 'Views / day', value: viewsPerDay, higherWins: true },
  { key: 'likes', label: 'Likes', value: (v) => Number(v.likeCount || 0), higherWins: true },
  {
    key: 'rate',
    label: 'Like rate',
    value: engagementRate,
    higherWins: true,
    format: (n) => `${n.toFixed(2)}%`,
  },
  { key: 'comments', label: 'Comments', value: (v) => Number(v.commentCount || 0), higherWins: true },
  {
    key: 'titleLength',
    label: 'Title characters',
    value: (v) => (v.title || '').length,
    higherWins: false,
  },
  {
    key: 'titleWords',
    label: 'Title words',
    value: (v) => (v.title || '').trim().split(/\s+/).filter(Boolean).length,
    higherWins: false,
  },
];

export default function CompareView({ items, onRemove, onSwap, onClear }) {
  const [size, setSize] = useState('feed');
  const [lens, setLens] = useState('none');

  if (items.length < 2) {
    return (
      <EmptyState title={items.length ? 'One more to go' : 'Nothing to compare yet'}>
        {items.length
          ? 'Pick a second thumbnail from Explore or your Library and they will line up here.'
          : 'Hover any thumbnail and hit Compare to put it in slot A, then pick a second one.'}
      </EmptyState>
    );
  }

  const [a, b] = items;
  const activeSize = SIZES.find((s) => s.id === size) || SIZES[0];
  const activeLens = LENSES.find((l) => l.id === lens) || LENSES[0];

  return (
    <section className="compare">
      <div className="compare__controls">
        <div className="toolbar__segment" role="group" aria-label="Preview size">
          {SIZES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mono${size === item.id ? ' is-active' : ''}`}
              onClick={() => setSize(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="toolbar__segment" role="group" aria-label="Visual test">
          {LENSES.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`mono${lens === item.id ? ' is-active' : ''}`}
              onClick={() => setLens(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="compare__controls-right">
          <button type="button" className="icon-button mono" onClick={onSwap}>
            ⇄ Swap
          </button>
          <button type="button" className="icon-button mono" onClick={onClear}>
            Clear
          </button>
        </div>
      </div>

      <div className="compare__stage">
        {[a, b].map((video, i) => (
          <figure key={video.videoId} className="compare__slot">
            <figcaption className="compare__slot-head">
              <span className="compare__badge mono">{i === 0 ? 'A' : 'B'}</span>
              <span className="compare__channel mono">{video.channelTitle || 'this channel'}</span>
              <button
                type="button"
                className="icon-button mono"
                onClick={() => onRemove(video.videoId)}
                aria-label={`Remove ${video.title} from comparison`}
              >
                ✕
              </button>
            </figcaption>

            <div className="compare__frame" style={{ width: activeSize.width, maxWidth: '100%' }}>
              <img src={video.thumbnail} alt={video.title} style={{ filter: activeLens.filter }} />
              <span className="compare__duration mono">{formatDuration(video.duration)}</span>
            </div>

            <p className="compare__title" style={{ width: activeSize.width, maxWidth: '100%' }}>
              {video.title}
            </p>
            <p className="compare__sub mono">
              {compactNumber(video.viewCount)} views · {formatDate(video.publishedAt)}
            </p>

            <button type="button" className="icon-button mono" onClick={() => downloadThumbnail(video)}>
              ↓ Download JPG
            </button>
          </figure>
        ))}
      </div>

      <table className="compare__table">
        <thead>
          <tr>
            <th scope="col" className="mono">metric</th>
            <th scope="col">A</th>
            <th scope="col">B</th>
            <th scope="col" className="mono">gap</th>
          </tr>
        </thead>
        <tbody>
          {METRICS.map((metric) => {
            const av = metric.value(a);
            const bv = metric.value(b);
            const format = metric.format || ((n) => fullNumber(Math.round(n)));
            const winner = !metric.higherWins || av === bv ? null : av > bv ? 'a' : 'b';
            const diff = av && bv ? `${(((Math.max(av, bv) / Math.min(av, bv)) - 1) * 100).toFixed(0)}%` : '—';

            return (
              <tr key={metric.key}>
                <th scope="row" className="mono">{metric.label}</th>
                <td className={winner === 'a' ? 'is-winner' : ''}>{format(av)}</td>
                <td className={winner === 'b' ? 'is-winner' : ''}>{format(bv)}</td>
                <td className="mono">{diff}</td>
              </tr>
            );
          })}
          <tr>
            <th scope="row" className="mono">Length</th>
            <td>{formatDuration(a.duration)}</td>
            <td>{formatDuration(b.duration)}</td>
            <td className="mono">—</td>
          </tr>
          <tr>
            <th scope="row" className="mono">Published</th>
            <td>{formatDate(a.publishedAt)}</td>
            <td>{formatDate(b.publishedAt)}</td>
            <td className="mono">—</td>
          </tr>
        </tbody>
      </table>
    </section>
  );
}
