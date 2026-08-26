import { compactNumber, fullNumber } from '../utils/format';

export default function ChannelHeader({ channel, stats }) {
  if (!channel) return null;

  return (
    <div className="channel-header">
      <img className="channel-header__avatar" src={channel.channelThumbnail} alt="" />

      <div className="channel-header__meta">
        <h2>{channel.channelTitle}</h2>
        <span className="mono">
          {channel.channelHandle ? `${channel.channelHandle} · ` : ''}
          {fullNumber(channel.videos.length)} of {fullNumber(channel.videoCount || channel.videos.length)} videos
          {channel.cached ? ' · from cache' : ''}
        </span>
      </div>

      <dl className="channel-header__stats">
        <div>
          <dt className="mono">subs</dt>
          <dd>{compactNumber(channel.subscriberCount)}</dd>
        </div>
        <div>
          <dt className="mono">channel views</dt>
          <dd>{compactNumber(channel.totalViews)}</dd>
        </div>
        <div>
          <dt className="mono">median views</dt>
          <dd>{compactNumber(stats.medianViews)}</dd>
        </div>
        <div>
          <dt className="mono">median likes %</dt>
          <dd>{stats.medianEngagement.toFixed(1)}%</dd>
        </div>
      </dl>
    </div>
  );
}
