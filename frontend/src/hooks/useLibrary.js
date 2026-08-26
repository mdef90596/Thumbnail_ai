import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'thumbnail-reel.library.v1';

// The library is personal to this browser - no accounts, nothing leaves the machine.
function read() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function newId() {
  return `f_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export default function useLibrary() {
  const [folders, setFolders] = useState(read);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(folders));
    } catch {
      // Storage full or blocked (private mode) - the session still works, it just
      // won't survive a refresh, so there's nothing useful to do here.
    }
  }, [folders]);

  const createFolder = useCallback((name) => {
    const folder = {
      id: newId(),
      name: name.trim() || 'Untitled folder',
      createdAt: new Date().toISOString(),
      items: [],
    };
    setFolders((prev) => [folder, ...prev]);
    return folder;
  }, []);

  const renameFolder = useCallback((folderId, name) => {
    setFolders((prev) =>
      prev.map((f) => (f.id === folderId ? { ...f, name: name.trim() || f.name } : f))
    );
  }, []);

  const deleteFolder = useCallback((folderId) => {
    setFolders((prev) => prev.filter((f) => f.id !== folderId));
  }, []);

  const addItem = useCallback((folderId, video, channel) => {
    setFolders((prev) =>
      prev.map((folder) => {
        if (folder.id !== folderId) return folder;
        if (folder.items.some((item) => item.videoId === video.videoId)) return folder;
        const item = {
          videoId: video.videoId,
          title: video.title,
          thumbnail: video.thumbnail,
          publishedAt: video.publishedAt,
          viewCount: video.viewCount,
          likeCount: video.likeCount,
          commentCount: video.commentCount,
          duration: video.duration,
          channelTitle: video.channelTitle || channel?.channelTitle || '',
          channelId: video.channelId || channel?.channelId || '',
          note: '',
          savedAt: new Date().toISOString(),
        };
        return { ...folder, items: [item, ...folder.items] };
      })
    );
  }, []);

  const removeItem = useCallback((folderId, videoId) => {
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? { ...folder, items: folder.items.filter((item) => item.videoId !== videoId) }
          : folder
      )
    );
  }, []);

  const setNote = useCallback((folderId, videoId, note) => {
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? {
              ...folder,
              items: folder.items.map((item) =>
                item.videoId === videoId ? { ...item, note } : item
              ),
            }
          : folder
      )
    );
  }, []);

  // Which folders already hold this video - drives the "saved" badge on a card.
  const foldersHolding = useCallback(
    (videoId) => folders.filter((f) => f.items.some((item) => item.videoId === videoId)),
    [folders]
  );

  const totalItems = folders.reduce((sum, folder) => sum + folder.items.length, 0);

  return {
    folders,
    totalItems,
    createFolder,
    renameFolder,
    deleteFolder,
    addItem,
    removeItem,
    setNote,
    foldersHolding,
  };
}
