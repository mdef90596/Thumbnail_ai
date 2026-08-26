import { useState } from 'react';

const EXAMPLES = ['youtube.com/@mkbhd', 'youtube.com/@veritasium'];

export default function SearchBar({ onSearch, loading }) {
  const [value, setValue] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!value.trim() || loading) return;
    onSearch(value.trim());
  }

  return (
    <div className="search-block">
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

      <p className="search-block__hint mono">
        try{' '}
        {EXAMPLES.map((example, i) => (
          <span key={example}>
            {i > 0 && ' · '}
            <button type="button" className="link-button" onClick={() => onSearch(example)}>
              {example}
            </button>
          </span>
        ))}
      </p>
    </div>
  );
}
