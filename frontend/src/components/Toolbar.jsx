export const SORTS = [
  { id: 'newest', label: 'Newest first' },
  { id: 'oldest', label: 'Oldest first' },
  { id: 'views', label: 'Most views' },
  { id: 'velocity', label: 'Views per day' },
  { id: 'likes', label: 'Most likes' },
  { id: 'engagement', label: 'Best like rate' },
];

export const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'long', label: 'Videos' },
  { id: 'shorts', label: 'Shorts' },
];

export default function Toolbar({ sort, onSort, filter, onFilter, query, onQuery, shown, total }) {
  return (
    <div className="toolbar">
      <input
        type="search"
        className="toolbar__search"
        value={query}
        onChange={(e) => onQuery(e.target.value)}
        placeholder="Filter by title…"
        aria-label="Filter thumbnails by title"
      />

      <div className="toolbar__segment" role="group" aria-label="Video type">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mono${filter === item.id ? ' is-active' : ''}`}
            onClick={() => onFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <label className="toolbar__sort mono">
        sort
        <select value={sort} onChange={(e) => onSort(e.target.value)}>
          {SORTS.map((item) => (
            <option key={item.id} value={item.id}>
              {item.label}
            </option>
          ))}
        </select>
      </label>

      <span className="toolbar__count mono">
        {shown === total ? `${total} frames` : `${shown} / ${total} frames`}
      </span>
    </div>
  );
}
