const TABS = [
  { id: 'explore', label: 'Explore' },
  { id: 'compare', label: 'Compare' },
  { id: 'library', label: 'Library' },
];

export default function TabBar({ tab, onChange, compareCount, libraryCount }) {
  const badges = { compare: compareCount, library: libraryCount };

  return (
    <nav className="tab-bar" aria-label="Sections">
      {TABS.map((item) => (
        <button
          key={item.id}
          type="button"
          className={`tab-bar__tab mono${tab === item.id ? ' is-active' : ''}`}
          onClick={() => onChange(item.id)}
          aria-current={tab === item.id ? 'page' : undefined}
        >
          {item.label}
          {badges[item.id] ? <span className="tab-bar__badge">{badges[item.id]}</span> : null}
        </button>
      ))}
    </nav>
  );
}
