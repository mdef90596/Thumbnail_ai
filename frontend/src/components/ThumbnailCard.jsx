export default function ThumbnailCard({ video, index }) {
  const frameNumber = String(index + 1).padStart(3, '0');

  return (
    <a
      className="thumb-card"
      href={`https://www.youtube.com/watch?v=${video.videoId}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="thumb-card__image">
        <img src={video.thumbnail} alt={video.title} loading="lazy" />
        <span className="thumb-card__frame mono">{frameNumber}</span>
      </div>
      <div className="thumb-card__info">
        <p className="thumb-card__title">{video.title}</p>
        <span className="thumb-card__date mono">
          {new Date(video.publishedAt).toLocaleDateString(undefined, {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
          })}
        </span>
      </div>
    </a>
  );
}
