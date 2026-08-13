import ThumbnailCard from './ThumbnailCard';

export default function ThumbnailGrid({ videos }) {
  if (!videos?.length) return null;

  return (
    <div className="reel">
      <div className="sprocket-strip" aria-hidden="true" />
      <div className="thumb-grid">
        {videos.map((video, i) => (
          <ThumbnailCard key={video.videoId} video={video} index={i} />
        ))}
      </div>
      <div className="sprocket-strip" aria-hidden="true" />
    </div>
  );
}
