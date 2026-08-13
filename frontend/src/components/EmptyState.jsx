export default function EmptyState() {
  return (
    <div className="empty-state">
      <div className="empty-state__reel" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>
      <p>No reel loaded yet. Paste a channel URL above to pull every thumbnail it's ever posted.</p>
    </div>
  );
}
