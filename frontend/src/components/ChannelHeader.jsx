export default function ChannelHeader({ channel }) {
  if (!channel) return null;

  const count = channel.videos.length;
  const label = count === 1 ? 'video' : 'videos';

  return (
    <div className="channel-header">
      <img className="channel-header__avatar" src={channel.channelThumbnail} alt="" />
      <div className="channel-header__meta">
        <h2>{channel.channelTitle}</h2>
        <span className="mono">
          {count} {label} loaded{channel.cached ? ' · from cache' : ''}
        </span>
      </div>
    </div>
  );
}
