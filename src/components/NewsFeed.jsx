import { useState, useEffect, useRef, useCallback } from 'react';
import ArticleCard from './ArticleCard';
import { getSourceBiasFromName } from '../data/sourceBias';

const CATEGORIES = [
  { value: '', label: 'Top Headlines', color: '#8b0000' },
  { value: 'business', label: 'Business', color: '#4a2060' },
  { value: 'technology', label: 'Technology', color: '#1a3a5c' },
  { value: 'health', label: 'Health', color: '#2d5a27' },
  { value: 'science', label: 'Science', color: '#0e6377' },
  { value: 'sports', label: 'Sports', color: '#b45309' },
  { value: 'entertainment', label: 'Entertainment', color: '#8b2252' },
  { value: 'government', label: 'Government', color: '#1a3a6c' },
  { value: 'us-underreported', label: 'American Underreported', color: '#6b4c2a' },
  { value: 'intl-underreported', label: "Int'l Underreported", color: '#2a4c6b' },
];

// For underreported categories, we exclude only the largest mainstream outlets
// to surface lesser-known coverage, but still show diverse sources
const MAJOR_US_DOMAINS = [
  'cnn.com', 'foxnews.com', 'msnbc.com', 'nytimes.com', 'washingtonpost.com',
].join(',');

// Major international networks excluded for international underreported
const MAJOR_INTL_DOMAINS = [
  'bbc.com', 'bbc.co.uk', 'theguardian.com', 'reuters.com', 'apnews.com',
  'aljazeera.com', 'france24.com', 'dw.com', 'cnn.com',
].join(',');

const DIALECTS = [
  { value: 'standard', label: 'Standard' },
  { value: 'southern', label: 'Southern' },
  { value: 'newYork', label: 'New York' },
  { value: 'valleyGirl', label: 'Valley Girl' },
  { value: 'academic', label: 'Academic' },
  { value: 'genZ', label: 'Gen Z' },
  { value: 'military', label: 'Military' },
  { value: 'pirate', label: 'Pirate' },
  { value: 'corporate', label: 'Corporate' },
  { value: 'grandparent', label: 'Grandparent' },
];

const BIAS_FILTERS = [
  { value: 'left-leaning', label: 'Left-Leaning', biases: ['far-left', 'left'] },
  { value: 'center', label: 'Center', biases: ['center-left', 'center', 'center-right'] },
  { value: 'right-leaning', label: 'Right-Leaning', biases: ['right', 'far-right'] },
];

const SORT_OPTIONS = [
  { value: 'recent', label: 'Most Recent' },
  { value: 'trending', label: 'Trending (Hot Topics)' },
  { value: 'title-asc', label: 'Alphabetical (A-Z)' },
  { value: 'title-desc', label: 'Alphabetical (Z-A)' },
];

const DATE_FILTERS = [
  { value: 'all', label: 'All Time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This Week' },
  { value: 'month', label: 'This Month' },
];

const API_KEY = '24b0e19ee51d4ed382c62f1e200a8749';
const BASE_URL = 'https://newsapi.org/v2';

export default function NewsFeed({ profile, keywords = [] }) {
  const [allArticles, setAllArticles] = useState([]);
  const [displayArticles, setDisplayArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [category, setCategory] = useState('');
  const [dialect, setDialect] = useState('standard');
  const [searchQuery, setSearchQuery] = useState('');
  const [biasFilter, setBiasFilter] = useState('');
  const [sourceFilter, setSourceFilter] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [dateFilter, setDateFilter] = useState('all');
  const [availableSources, setAvailableSources] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const observerTarget = useRef(null);

  const ARTICLES_PER_PAGE = 20;

  // Helper to calculate days elapsed
  const getDaysOld = (dateStr) => {
    if (!dateStr) return 999;
    const articleDate = new Date(dateStr);
    const now = new Date();
    return Math.floor((now - articleDate) / (1000 * 60 * 60 * 24));
  };

  // Filter articles based on current filters and sort
  const filteredArticles = useCallback(() => {
    let result = allArticles;

    // Filter by bias
    if (biasFilter) {
      const selectedBiases = BIAS_FILTERS.find(b => b.value === biasFilter)?.biases || [];
      result = result.filter(a => {
        const bias = getSourceBiasFromName(a.source?.name || '').lean;
        return selectedBiases.includes(bias);
      });
    }

    // Filter by specific source
    if (sourceFilter) {
      result = result.filter(a => a.source?.name === sourceFilter);
    }

    // Filter by date range
    if (dateFilter !== 'all') {
      result = result.filter(a => {
        const daysOld = getDaysOld(a.publishedAt);
        if (dateFilter === 'today') return daysOld === 0;
        if (dateFilter === 'week') return daysOld <= 7;
        if (dateFilter === 'month') return daysOld <= 30;
        return true;
      });
    }

    // Apply sorting
    const sorted = [...result];
    if (sortBy === 'recent') {
      sorted.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
    } else if (sortBy === 'trending') {
      // Sort by engagement score (if available from API, else use combination of source prominence and date)
      sorted.sort((a, b) => {
        const aScore = (getSourceBiasFromName(a.source?.name || '').lean === 'center' ? 10 : 5) +
                       (Math.max(0, 30 - getDaysOld(a.publishedAt)));
        const bScore = (getSourceBiasFromName(b.source?.name || '').lean === 'center' ? 10 : 5) +
                       (Math.max(0, 30 - getDaysOld(b.publishedAt)));
        return bScore - aScore;
      });
    } else if (sortBy === 'title-asc') {
      sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    } else if (sortBy === 'title-desc') {
      sorted.sort((a, b) => (b.title || '').localeCompare(a.title || ''));
    }

    return sorted;
  }, [allArticles, biasFilter, sourceFilter, dateFilter, sortBy]);

  // Update display articles based on page and filters
  useEffect(() => {
    const filtered = filteredArticles();
    const start = 0;
    const end = page * ARTICLES_PER_PAGE;
    setDisplayArticles(filtered.slice(start, end));
    setHasMore(filtered.length > end);
  }, [page, biasFilter, sourceFilter, dateFilter, sortBy, filteredArticles]);

  // Extract unique sources from articles
  useEffect(() => {
    const sources = [...new Set(allArticles.map(a => a.source?.name).filter(Boolean))].sort();
    setAvailableSources(sources);
  }, [allArticles]);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && hasMore && !loadingMore) {
        setPage(p => p + 1);
      }
    });

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [hasMore, loadingMore]);

  useEffect(() => {
    fetchNews();
    setPage(1);
  }, [category, searchQuery]);

  async function fetchNews(query = '') {
    setLoading(true);
    setError(null);
    setAllArticles([]);
    setPage(1);

    try {
      let url;

      // Build query based on category - prioritize 'everything' endpoint for broader source coverage
      if (query) {
        // Custom search query
        url = `${BASE_URL}/everything?q=${encodeURIComponent(query)}&language=en&sortBy=publishedAt&pageSize=100&apiKey=${API_KEY}`;
      } else if (category === 'government') {
        const govQuery = 'congress OR senate OR "white house" OR "federal government" OR legislation OR "executive order" OR "trump administration"';
        url = `${BASE_URL}/everything?q=${encodeURIComponent(govQuery)}&language=en&sortBy=publishedAt&pageSize=100&apiKey=${API_KEY}`;
      } else if (category === 'us-underreported') {
        // US underreported: all US news except major outlets
        url = `${BASE_URL}/everything?q=news&language=en&excludeDomains=${MAJOR_US_DOMAINS}&sortBy=publishedAt&pageSize=100&apiKey=${API_KEY}`;
      } else if (category === 'intl-underreported') {
        const intlQuery = 'Gaza OR Sudan OR Iran OR Yemen OR Myanmar OR Congo OR Ukraine OR "war crimes" OR sanctions OR ceasefire OR "human rights" OR coup OR referendum OR "martial law" OR protest OR "foreign policy"';
        url = `${BASE_URL}/everything?q=${encodeURIComponent(intlQuery)}&language=en&excludeDomains=${MAJOR_INTL_DOMAINS}&sortBy=publishedAt&pageSize=100&apiKey=${API_KEY}`;
      } else if (category) {
        // Use 'everything' endpoint with category keywords for broader source coverage
        const categoryQueries = {
          'business': 'business OR economy OR finance OR market OR corporate OR company',
          'technology': 'technology OR tech OR software OR ai OR cybersecurity OR startup OR innovation',
          'health': 'health OR medical OR doctor OR hospital OR disease OR vaccine OR drug',
          'science': 'science OR research OR breakthrough OR study OR nasa OR scientist',
          'sports': 'sports OR game OR team OR player OR championship OR league OR olympic',
          'entertainment': 'entertainment OR movie OR celebrity OR music OR actor OR film OR show',
        };
        const q = categoryQueries[category] || category;
        url = `${BASE_URL}/everything?q=${encodeURIComponent(q)}&language=en&sortBy=publishedAt&pageSize=100&apiKey=${API_KEY}`;
      } else {
        // Top headlines - general news from all sources
        url = `${BASE_URL}/everything?q=news&language=en&sortBy=publishedAt&pageSize=100&apiKey=${API_KEY}`;
      }

      const response = await fetch(url);
      const data = await response.json();

      if (data.status === 'ok') {
        const filtered = data.articles.filter(a => a.title && a.title !== '[Removed]' && a.source?.name);
        setAllArticles(filtered);
      } else {
        setError(data.message || 'Failed to fetch news');
      }
    } catch (err) {
      setError('Failed to fetch news. Please try again.');
    }

    setLoading(false);
  }

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      fetchNews(searchQuery.trim());
    }
  };

  const resetFilters = () => {
    setBiasFilter('');
    setSourceFilter('');
    setDateFilter('all');
    setSortBy('recent');
    setPage(1);
  };

  return (
    <div className="section-content">
      {/* Search */}
      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search news topics..."
          className="search-input"
        />
        <button type="submit" className="search-btn">Search</button>
        {searchQuery && (
          <button
            type="button"
            className="clear-search"
            onClick={() => { setSearchQuery(''); }}
          >
            &times;
          </button>
        )}
      </form>

      {/* Category Tabs */}
      <div className="category-tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.value}
            className={`category-tab ${category === cat.value ? 'active' : ''}`}
            onClick={() => { setCategory(cat.value); setSearchQuery(''); }}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Filters Section */}
      <div className="filters-section">
        <div className="filter-group">
          <label className="filter-label">Political Bias:</label>
          <div className="filter-buttons">
            <button
              className={`filter-btn ${!biasFilter ? 'active' : ''}`}
              onClick={() => setBiasFilter('')}
            >
              All Sources
            </button>
            {BIAS_FILTERS.map(filter => (
              <button
                key={filter.value}
                className={`filter-btn ${biasFilter === filter.value ? 'active' : ''}`}
                onClick={() => setBiasFilter(filter.value)}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        {availableSources.length > 0 && (
          <div className="filter-group">
            <label className="filter-label">Specific Source:</label>
            <select
              className="source-select"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
            >
              <option value="">All Sources</option>
              {availableSources.map(source => (
                <option key={source} value={source}>{source}</option>
              ))}
            </select>
          </div>
        )}

        <div className="filter-group">
          <label className="filter-label">Date Range:</label>
          <div className="filter-buttons">
            {DATE_FILTERS.map(filter => (
              <button
                key={filter.value}
                className={`filter-btn ${dateFilter === filter.value ? 'active' : ''}`}
                onClick={() => { setDateFilter(filter.value); setPage(1); }}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>

        <div className="filter-group">
          <label className="filter-label">Sort By:</label>
          <select
            className="source-select sort-select"
            value={sortBy}
            onChange={(e) => { setSortBy(e.target.value); setPage(1); }}
          >
            {SORT_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {(biasFilter || sourceFilter || dateFilter !== 'all' || sortBy !== 'recent') && (
          <button className="reset-filters" onClick={resetFilters}>
            Reset All
          </button>
        )}
      </div>

      {/* Dialect Selector */}
      <div className="dialect-selector">
        <span className="dialect-label">Summary Style:</span>
        <div className="dialect-options">
          {DIALECTS.map((d) => (
            <button
              key={d.value}
              className={`dialect-btn ${dialect === d.value ? 'active' : ''}`}
              onClick={() => setDialect(d.value)}
            >
              {d.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="feed-content">
        <div className="edition-bar">
          <span>
            {category
              ? CATEGORIES.find(c => c.value === category)?.label.toUpperCase()
              : 'TOP HEADLINES'
            }
            {searchQuery ? ` \u2014 "${searchQuery}"` : ''}
            {biasFilter ? ` \u2014 ${BIAS_FILTERS.find(b => b.value === biasFilter)?.label}` : ''}
            {sourceFilter ? ` \u2014 ${sourceFilter}` : ''}
            {dateFilter !== 'all' ? ` \u2014 ${DATE_FILTERS.find(d => d.value === dateFilter)?.label}` : ''}
            {sortBy !== 'recent' ? ` \u2014 ${SORT_OPTIONS.find(s => s.value === sortBy)?.label}` : ''}
          </span>
        </div>

        {loading && (
          <div className="loading">
            <div className="spinner" />
            <p>Setting the type...</p>
          </div>
        )}

        {error && (
          <div className="error-message">
            <span>{error}</span>
            <button onClick={() => fetchNews()}>Retry</button>
          </div>
        )}

        {!loading && !error && displayArticles.length === 0 && allArticles.length === 0 && (
          <div className="no-results">
            <p>No articles found. Try a different search or category.</p>
          </div>
        )}

        {!loading && !error && displayArticles.length === 0 && allArticles.length > 0 && (
          <div className="no-results">
            <p>No articles match your filters. Try adjusting them.</p>
          </div>
        )}

        <div className="articles-grid">
          {displayArticles.map((article, index) => (
            <ArticleCard
              key={`${article.url}-${index}`}
              article={article}
              profile={profile}
              dialect={dialect}
              keywords={keywords}
            />
          ))}
        </div>

        {/* Infinite scroll trigger */}
        {hasMore && !loading && (
          <div ref={observerTarget} className="infinite-scroll-trigger">
            {loadingMore && (
              <div className="loading-more">
                <div className="spinner" />
                <p>Loading more articles...</p>
              </div>
            )}
          </div>
        )}

        {!hasMore && displayArticles.length > 0 && (
          <div className="end-of-feed">
            <p>You've reached the end of articles</p>
          </div>
        )}
      </main>
    </div>
  );
}
