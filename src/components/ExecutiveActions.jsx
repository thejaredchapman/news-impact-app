import { useState, useEffect } from 'react';
import { fetchPresidentialDocuments, normalizeDocument } from '../utils/federalRegister';
import ExecutiveActionCard from './ExecutiveActionCard';

const DOC_TYPE_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'Executive Order', label: 'Executive Orders' },
  { value: 'Presidential Memorandum', label: 'Memoranda' },
  { value: 'Proclamation', label: 'Proclamations' },
];

export default function ExecutiveActions({ profile, keywords = [] }) {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const loadDocuments = async (pageNum = 1) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchPresidentialDocuments(pageNum, 20);
      const normalized = (data.results || []).map(normalizeDocument);
      setDocuments(normalized);
      setTotalPages(Math.ceil((data.count || 0) / 20));
      setPage(pageNum);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDocuments(1);
  }, []);

  const filtered = filter === 'all'
    ? documents
    : documents.filter(d => d.type === filter);

  return (
    <div className="section-content">
      <div className="section-header">
        <h2 className="section-title">Executive Actions</h2>
        <p className="section-subtitle">Presidential documents from the Federal Register</p>
      </div>

      <div className="filter-bar">
        {DOC_TYPE_FILTERS.map(f => (
          <button
            key={f.value}
            className={`filter-btn ${filter === f.value ? 'active' : ''}`}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading executive actions...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <span>{error}</span>
          <button onClick={() => loadDocuments(page)}>Retry</button>
        </div>
      )}

      {!loading && !error && filtered.length === 0 && (
        <div className="no-results">
          No executive actions found for this filter.
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="articles-grid">
            {filtered.map(doc => (
              <ExecutiveActionCard
                key={doc.id}
                action={doc}
                profile={profile}
                keywords={keywords}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="page-btn"
                disabled={page <= 1}
                onClick={() => loadDocuments(page - 1)}
              >
                ← Previous
              </button>
              <span className="page-info">Page {page} of {totalPages}</span>
              <button
                className="page-btn"
                disabled={page >= totalPages}
                onClick={() => loadDocuments(page + 1)}
              >
                Next →
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
