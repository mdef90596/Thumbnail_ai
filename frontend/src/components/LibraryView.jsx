import { useEffect, useState } from 'react';
import EmptyState from './EmptyState';
import { downloadMany, downloadThumbnail } from '../services/api';
import { compactNumber, engagementRate, formatDate } from '../utils/format';

function FolderItem({ item, folderId, library, comparing, onCompare }) {
  const [note, setNote] = useState(item.note || '');

  // Keep the box in step when the same item is edited from another folder.
  useEffect(() => setNote(item.note || ''), [item.note]);

  return (
    <article className={`lib-item${comparing ? ' is-comparing' : ''}`}>
      <div className="lib-item__image">
        <img src={item.thumbnail} alt={item.title} loading="lazy" />
      </div>

      <div className="lib-item__body">
        <p className="lib-item__title">{item.title}</p>
        <p className="lib-item__meta mono">
          {item.channelTitle ? `${item.channelTitle} · ` : ''}
          {compactNumber(item.viewCount)} views · {engagementRate(item).toFixed(1)}% likes ·{' '}
          {formatDate(item.publishedAt)}
        </p>

        <textarea
          className="lib-item__note"
          value={note}
          placeholder="What works here? (hook, face, contrast, text weight…)"
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => library.setNote(folderId, item.videoId, note)}
          rows={2}
        />

        <div className="lib-item__actions">
          <button type="button" className="icon-button mono" onClick={() => onCompare(item)}>
            {comparing ? 'Selected' : 'Compare'}
          </button>
          <button type="button" className="icon-button mono" onClick={() => downloadThumbnail(item)}>
            ↓ JPG
          </button>
          <a
            className="icon-button mono"
            href={`https://www.youtube.com/watch?v=${item.videoId}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Watch
          </a>
          <button
            type="button"
            className="icon-button mono is-danger"
            onClick={() => library.removeItem(folderId, item.videoId)}
          >
            Remove
          </button>
        </div>
      </div>
    </article>
  );
}

export default function LibraryView({ library, compareIds, onCompare }) {
  const [activeId, setActiveId] = useState(library.folders[0]?.id || null);
  const [newName, setNewName] = useState('');
  const [renaming, setRenaming] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const active = library.folders.find((f) => f.id === activeId) || library.folders[0] || null;

  // A deleted folder shouldn't leave the pane pointing at nothing.
  useEffect(() => {
    if (!library.folders.some((f) => f.id === activeId)) {
      setActiveId(library.folders[0]?.id || null);
    }
  }, [library.folders, activeId]);

  function handleCreate(e) {
    e.preventDefault();
    if (!newName.trim()) return;
    const folder = library.createFolder(newName);
    setActiveId(folder.id);
    setNewName('');
  }

  async function handleDownloadAll() {
    if (!active?.items.length || downloading) return;
    setDownloading(true);
    try {
      await downloadMany(active.items);
    } finally {
      setDownloading(false);
    }
  }

  return (
    <section className="library">
      <aside className="library__folders">
        <h3 className="library__heading mono">Folders</h3>

        <ul>
          {library.folders.map((folder) => (
            <li key={folder.id}>
              <button
                type="button"
                className={folder.id === active?.id ? 'is-active' : ''}
                onClick={() => {
                  setActiveId(folder.id);
                  setRenaming(false);
                }}
              >
                <span>{folder.name}</span>
                <span className="mono">{folder.items.length}</span>
              </button>
            </li>
          ))}
        </ul>

        <form className="library__new" onSubmit={handleCreate}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New folder…"
            aria-label="New folder name"
          />
          <button type="submit" className="mono">
            Add
          </button>
        </form>
      </aside>

      <div className="library__content">
        {!active ? (
          <EmptyState title="No folders yet">
            Make a folder — "Faces", "Big text", "Rivals" — then save thumbnails into it from
            Explore. Everything stays in this browser.
          </EmptyState>
        ) : (
          <>
            <header className="library__bar">
              {renaming ? (
                <input
                  className="library__rename"
                  defaultValue={active.name}
                  autoFocus
                  onBlur={(e) => {
                    library.renameFolder(active.id, e.target.value);
                    setRenaming(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') e.currentTarget.blur();
                    if (e.key === 'Escape') setRenaming(false);
                  }}
                />
              ) : (
                <h3>{active.name}</h3>
              )}

              <span className="mono library__count">
                {active.items.length} {active.items.length === 1 ? 'thumbnail' : 'thumbnails'}
              </span>

              <div className="library__bar-actions">
                <button type="button" className="icon-button mono" onClick={() => setRenaming(true)}>
                  Rename
                </button>
                <button
                  type="button"
                  className="icon-button mono"
                  onClick={handleDownloadAll}
                  disabled={!active.items.length || downloading}
                >
                  {downloading ? 'Downloading…' : '↓ Download all'}
                </button>
                <button
                  type="button"
                  className="icon-button mono is-danger"
                  onClick={() => {
                    if (confirm(`Delete "${active.name}" and its ${active.items.length} saved thumbnails?`)) {
                      library.deleteFolder(active.id);
                    }
                  }}
                >
                  Delete
                </button>
              </div>
            </header>

            {active.items.length === 0 ? (
              <EmptyState title="This folder is empty">
                Head to Explore, hit ☆ Save on a thumbnail and drop it in here.
              </EmptyState>
            ) : (
              <div className="lib-list">
                {active.items.map((item) => (
                  <FolderItem
                    key={item.videoId}
                    item={item}
                    folderId={active.id}
                    library={library}
                    comparing={compareIds.includes(item.videoId)}
                    onCompare={onCompare}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
