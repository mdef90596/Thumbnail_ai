import { useCallback, useMemo, useState } from 'react';
import TabBar from './components/TabBar';
import SearchBar from './components/SearchBar';
import ChannelHeader from './components/ChannelHeader';
import Toolbar from './components/Toolbar';
import ThumbnailGrid from './components/ThumbnailGrid';
import CompareView from './components/CompareView';
import LibraryView from './components/LibraryView';
import EmptyState from './components/EmptyState';
import useLibrary from './hooks/useLibrary';
import { fetchChannelThumbnails } from './services/api';
import { durationSeconds, engagementRate, viewsPerDay } from './utils/format';
import './App.css';

function median(values) {
  if (!values.length) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

const SORTERS = {
  newest: (a, b) => new Date(b.publishedAt) - new Date(a.publishedAt),
  oldest: (a, b) => new Date(a.publishedAt) - new Date(b.publishedAt),
  views: (a, b) => (b.viewCount || 0) - (a.viewCount || 0),
  velocity: (a, b) => viewsPerDay(b) - viewsPerDay(a),
  likes: (a, b) => (b.likeCount || 0) - (a.likeCount || 0),
  engagement: (a, b) => engagementRate(b) - engagementRate(a),
};

export default function App() {
  const [tab, setTab] = useState('explore');
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [sort, setSort] = useState('newest');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  const [compare, setCompare] = useState([]);
  const library = useLibrary();

  async function handleSearch(url) {
    setLoading(true);
    setError('');
    setTab('explore');
    try {
      const data = await fetchChannelThumbnails(url);
      // Stamp the channel onto each video so a saved or compared thumbnail still
      // knows where it came from once it's out of this list.
      data.videos = data.videos.map((video) => ({
        ...video,
        channelTitle: data.channelTitle,
        channelId: data.channelId,
      }));
      setChannel(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Try again.');
      setChannel(null);
    } finally {
      setLoading(false);
    }
  }

  // Two slots. A third pick pushes out the older one.
  const toggleCompare = useCallback((video) => {
    setCompare((prev) => {
      const without = prev.filter((item) => item.videoId !== video.videoId);
      if (without.length !== prev.length) return without;
      return [...prev, video].slice(-2);
    });
  }, []);

  const stats = useMemo(() => {
    const videos = channel?.videos || [];
    return {
      medianViews: median(videos.map((v) => Number(v.viewCount || 0))),
      medianEngagement: median(videos.map(engagementRate)),
    };
  }, [channel]);

  const visible = useMemo(() => {
    const videos = channel?.videos || [];
    const needle = query.trim().toLowerCase();

    return videos
      .filter((video) => {
        if (needle && !video.title.toLowerCase().includes(needle)) return false;
        const secs = durationSeconds(video.duration);
        if (filter === 'shorts') return secs > 0 && secs <= 60;
        if (filter === 'long') return secs === 0 || secs > 60;
        return true;
      })
      .sort(SORTERS[sort] || SORTERS.newest);
  }, [channel, query, filter, sort]);

  const compareIds = compare.map((item) => item.videoId);

  return (
    <div className="app">
      <header className="slate">
        <h1>Thumbnail Reel</h1>
        <p className="mono">channel url → every thumbnail, the numbers behind it, side by side</p>
        <TabBar
          tab={tab}
          onChange={setTab}
          compareCount={compare.length}
          libraryCount={library.totalItems}
        />
      </header>

      <main>
        {tab === 'explore' && (
          <>
            <SearchBar onSearch={handleSearch} loading={loading} />

            {error && <p className="error-text">{error}</p>}

            {loading && (
              <p className="loading-text mono">
                Fetching thumbnails and stats — large channels take a little longer…
              </p>
            )}

            {!loading && !error && channel && (
              <>
                <ChannelHeader channel={channel} stats={stats} />
                <Toolbar
                  sort={sort}
                  onSort={setSort}
                  filter={filter}
                  onFilter={setFilter}
                  query={query}
                  onQuery={setQuery}
                  shown={visible.length}
                  total={channel.videos.length}
                />
                {visible.length ? (
                  <ThumbnailGrid
                    videos={visible}
                    library={library}
                    compareIds={compareIds}
                    onCompare={toggleCompare}
                    median={stats.medianViews}
                  />
                ) : (
                  <EmptyState title="Nothing matches">
                    No thumbnail on this channel matches that filter. Try clearing the search box.
                  </EmptyState>
                )}
              </>
            )}

            {!loading && !channel && !error && (
              <EmptyState title="No reel loaded yet">
                Paste a channel URL above to pull every thumbnail it has posted, with views, likes
                and like-rate on each one.
              </EmptyState>
            )}
          </>
        )}

        {tab === 'compare' && (
          <CompareView
            items={compare}
            onRemove={(videoId) => setCompare((prev) => prev.filter((i) => i.videoId !== videoId))}
            onSwap={() => setCompare((prev) => [...prev].reverse())}
            onClear={() => setCompare([])}
          />
        )}

        {tab === 'library' && (
          <LibraryView library={library} compareIds={compareIds} onCompare={toggleCompare} />
        )}
      </main>

      {compare.length > 0 && tab !== 'compare' && (
        <button type="button" className="compare-dock mono" onClick={() => setTab('compare')}>
          {compare.length === 1 ? '1 selected — pick one more' : '2 selected — open compare'}
        </button>
      )}

      <footer className="mono">Uses the YouTube Data API v3. Not affiliated with YouTube or Google.</footer>
    </div>
  );
}
