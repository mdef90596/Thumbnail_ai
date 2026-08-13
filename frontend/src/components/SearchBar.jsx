import { useState } from 'react';

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim() || loading) return;
    onSearch(value.trim());
  }

  return (
    <form className="search-bar" onSubmit={handleSubmit}>
      <span className="search-bar__label">URL</span>
      <input
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="youtube.com/@channelname"
        aria-label="YouTube channel URL"
      />
      <button type="submit" disabled={loading}>
        {loading ? 'Fetching…' : 'Load reel'}
      </button>
    </form>
  );
}
