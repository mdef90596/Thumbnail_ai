import { useEffect, useRef, useState } from 'react';

export default function SaveMenu({ video, library, onClose }) {
  const [name, setName] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    function handleAway(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    function handleKey(e) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('mousedown', handleAway);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleAway);
      document.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  const holding = new Set(library.foldersHolding(video.videoId).map((f) => f.id));

  function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    const folder = library.createFolder(name);
    library.addItem(folder.id, video);
    setName('');
    onClose();
  }

  return (
    <div className="save-menu" ref={ref}>
      <p className="save-menu__title mono">Save to folder</p>

      {library.folders.length > 0 && (
        <ul className="save-menu__list">
          {library.folders.map((folder) => {
            const saved = holding.has(folder.id);
            return (
              <li key={folder.id}>
                <button
                  type="button"
                  className={saved ? 'is-saved' : ''}
                  onClick={() =>
                    saved
                      ? library.removeItem(folder.id, video.videoId)
                      : library.addItem(folder.id, video)
                  }
                >
                  <span className="save-menu__check" aria-hidden="true">
                    {saved ? '✓' : '+'}
                  </span>
                  <span className="save-menu__name">{folder.name}</span>
                  <span className="save-menu__count mono">{folder.items.length}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <form className="save-menu__new" onSubmit={handleCreate}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New folder…"
          aria-label="New folder name"
        />
        <button type="submit" className="mono">
          Add
        </button>
      </form>
    </div>
  );
}
