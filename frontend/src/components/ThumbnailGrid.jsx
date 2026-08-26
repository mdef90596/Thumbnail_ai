import ThumbnailCard from './ThumbnailCard';

export default function ThumbnailGrid({ videos, library, compareIds, onCompare, median }) {
  if (!videos?.length) return null;

  return (
    <div className="reel">
      <div className="sprocket-strip" aria-hidden="true" />
      <div className="thumb-grid">
        {videos.map((video, i) => (
          <ThumbnailCard
            key={video.videoId}
            video={video}
            index={i}
            library={library}
            comparing={compareIds.includes(video.videoId)}
            onCompare={onCompare}
            median={median}
          />
        ))}
      </div>
      <div className="sprocket-strip" aria-hidden="true" />
    </div>
  );
}
