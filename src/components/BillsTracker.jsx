import { useState, useEffect } from 'react';
import { fetchBills, normalizeBill, getBillStatus, hasCongressApiKey } from '../utils/congress';
import { analyzePork } from '../utils/porkDetector';
import BillCard from './BillCard';
import BillDetail from './BillDetail';

const STATUS_STEPS = [
  'Introduced',
  'Referred to Committee',
  'In Committee',
  'Passed House',
  'Passed Senate',
  'Signed into Law',
];

const STATUS_FILTERS = [
  { value: 'all', label: 'All Bills' },
  { value: 'Introduced', label: 'Introduced' },
  { value: 'In Committee', label: 'In Committee' },
  { value: 'Passed House', label: 'Passed House' },
  { value: 'Passed Senate', label: 'Passed Senate' },
  { value: 'Signed into Law', label: 'Signed' },
];

const PORK_FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'clean', label: 'Clean' },
  { value: 'mild', label: 'Mild Pork' },
  { value: 'heavy', label: 'Heavy Pork' },
];

export default function BillsTracker({ profile, keywords = [] }) {
  const [bills, setBills] = useState([]);
  const [billStatuses, setBillStatuses] = useState({});
  const [billPork, setBillPork] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [porkFilter, setPorkFilter] = useState('all');
  const [selectedBill, setSelectedBill] = useState(null);
  const [hasKey] = useState(hasCongressApiKey());
  const [offset, setOffset] = useState(0);

  const loadBills = async (newOffset = 0) => {
    if (!hasCongressApiKey()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBills(newOffset, 20);
      const billList = data.bills || [];
      const normalized = billList.map(normalizeBill);
      setBills(normalized);
      setOffset(newOffset);

      // Analyze pork for each bill based on title
      const porkResults = {};
      for (const bill of normalized) {
        porkResults[bill.id] = analyzePork(bill, bill.latestActionText || '');
      }
      setBillPork(porkResults);

      // Set default statuses based on latest action
      const statuses = {};
      for (const bill of normalized) {
        statuses[bill.id] = getBillStatus([{ text: bill.latestActionText }]);
      }
      setBillStatuses(statuses);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (hasKey) loadBills(0);
  }, [hasKey]);

  const filteredBills = bills.filter(bill => {
    const status = billStatuses[bill.id] || 'Introduced';
    const pork = billPork[bill.id];

    if (statusFilter !== 'all' && status !== statusFilter) return false;
    if (porkFilter !== 'all' && pork?.score !== porkFilter) return false;

    return true;
  });

  if (selectedBill) {
    return (
      <BillDetail
        bill={selectedBill}
        profile={profile}
        keywords={keywords}
        onBack={() => setSelectedBill(null)}
      />
    );
  }

  if (!hasKey) {
    return (
      <div className="section-content">
        <div className="section-header">
          <h2 className="section-title">Bills Tracker</h2>
          <p className="section-subtitle">119th Congress — Trump's Second Term</p>
        </div>
        <div className="api-key-setup">
          <h3>Congress.gov API Key Required</h3>
          <p>To track bills, a Congress.gov API key must be configured in the <code>.env</code> file.</p>
          <p>Set <code>VITE_CONGRESS_API_KEY</code> with a free key from{' '}
            <a href="https://api.data.gov/signup/" target="_blank" rel="noopener noreferrer">api.data.gov/signup</a>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="section-content">
      <div className="section-header">
        <h2 className="section-title">Bills Tracker</h2>
        <p className="section-subtitle">119th Congress — Trump's Second Term</p>
      </div>

      {/* Status Pipeline */}
      <div className="status-pipeline">
        {STATUS_STEPS.map((step, i) => (
          <div key={step} className="pipeline-step">
            <div className={`pipeline-dot ${i === 0 ? 'active' : ''}`}></div>
            <span className="pipeline-label">{step}</span>
            {i < STATUS_STEPS.length - 1 && <div className="pipeline-line"></div>}
          </div>
        ))}
      </div>

      <div className="filter-row">
        <div className="filter-bar">
          <span className="filter-group-label">Status:</span>
          {STATUS_FILTERS.map(f => (
            <button
              key={f.value}
              className={`filter-btn ${statusFilter === f.value ? 'active' : ''}`}
              onClick={() => setStatusFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="filter-bar">
          <span className="filter-group-label">Pork:</span>
          {PORK_FILTERS.map(f => (
            <button
              key={f.value}
              className={`filter-btn ${porkFilter === f.value ? 'active' : ''}`}
              onClick={() => setPorkFilter(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading bills from Congress.gov...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <span>{error}</span>
          <button onClick={() => loadBills(offset)}>Retry</button>
        </div>
      )}

      {!loading && !error && filteredBills.length === 0 && (
        <div className="no-results">
          No bills match the current filters.
        </div>
      )}

      {!loading && !error && (
        <>
          <div className="articles-grid">
            {filteredBills.map(bill => (
              <BillCard
                key={bill.id}
                bill={bill}
                status={billStatuses[bill.id] || 'Introduced'}
                pork={billPork[bill.id]}
                profile={profile}
                keywords={keywords}
                subjects={bill.subjects}
                onSelect={setSelectedBill}
              />
            ))}
          </div>

          <div className="pagination">
            <button
              className="page-btn"
              disabled={offset === 0}
              onClick={() => loadBills(Math.max(0, offset - 20))}
            >
              ← Previous
            </button>
            <span className="page-info">Showing {offset + 1} - {offset + bills.length}</span>
            <button
              className="page-btn"
              onClick={() => loadBills(offset + 20)}
            >
              Next →
            </button>
          </div>
        </>
      )}
    </div>
  );
}
