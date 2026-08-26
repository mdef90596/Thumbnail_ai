export default function EmptyState({ title, children }) {
  return (
    <div className="empty-state">
      <div className="empty-state__reel" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      {title && <h3>{title}</h3>}
      <p>{children}</p>
    </div>
  );
}
