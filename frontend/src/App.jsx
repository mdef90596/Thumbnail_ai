import { useState } from 'react';
import SearchBar from './components/SearchBar';
import ChannelHeader from './components/ChannelHeader';
import ThumbnailGrid from './components/ThumbnailGrid';
import EmptyState from './components/EmptyState';
import { fetchChannelThumbnails } from './services/api';
import './App.css';

export default function App() {
  const [channel, setChannel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSearch(url) {
    setLoading(true);
    setError('');
    try {
      const data = await fetchChannelThumbnails(url);
      setChannel(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Try again.');
      setChannel(null);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <header className="slate">
        <h1>Thumbnail Reel</h1>
        <p className="mono">channel url → full contact sheet</p>
      </header>

      <main>
        <SearchBar onSearch={handleSearch} loading={loading} />

        {error && <p className="error-text">{error}</p>}

        {loading && (
          <p className="loading-text mono">Fetching thumbnails — large channels take a little longer…</p>
        )}

        {!loading && !error && channel && (
          <>
            <ChannelHeader channel={channel} />
            <ThumbnailGrid videos={channel.videos} />
          </>
        )}

        {!loading && !channel && !error && <EmptyState />}
      </main>

      <footer className="mono">Uses the YouTube Data API v3. Not affiliated with YouTube or Google.</footer>
    </div>
  );
}
