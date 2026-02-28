import { useState, useEffect } from 'react';
import { fetchPresidentialDocuments, normalizeDocument } from '../utils/federalRegister';
import { fetchBills, normalizeBill, hasCongressApiKey } from '../utils/congress';
import { analyzeImpact } from '../utils/impactAnalyzer';
import ExecutiveActionCard from './ExecutiveActionCard';
import BillCard from './BillCard';
import ArticleCard from './ArticleCard';

const NEWS_API_KEY = '24b0e19ee51d4ed382c62f1e200a8749';
const NEWS_API_BASE = 'https://newsapi.org/v2';

export default function Dashboard({ profile, keywords = [], onNavigate }) {
  const [eos, setEos] = useState([]);
  const [bills, setBills] = useState([]);
  const [articles, setArticles] = useState([]);
  const [eosLoading, setEosLoading] = useState(true);
  const [billsLoading, setBillsLoading] = useState(true);
  const [articlesLoading, setArticlesLoading] = useState(true);
  const [eoCount, setEoCount] = useState(0);
  const [billCount, setBillCount] = useState(0);

  useEffect(() => {
    // Load executive actions
    fetchPresidentialDocuments(1, 3)
      .then(data => {
        setEos((data.results || []).map(normalizeDocument));
        setEoCount(data.count || 0);
      })
      .catch(() => {})
      .finally(() => setEosLoading(false));

    // Load bills (only if API key exists)
    if (hasCongressApiKey()) {
      fetchBills(0, 3)
        .then(data => {
          const billList = data.bills || [];
          setBills(billList.map(normalizeBill));
          setBillCount(data.pagination?.count || billList.length);
        })
        .catch(() => {})
        .finally(() => setBillsLoading(false));
    } else {
      setBillsLoading(false);
    }

    // Load latest news articles - government/policy focused
    fetch(`${NEWS_API_BASE}/everything?q=congress OR senate OR white house OR legislation OR policy&language=en&sortBy=publishedAt&pageSize=6&apiKey=${NEWS_API_KEY}`)
      .then(res => res.json())
      .then(data => {
        if (data.status === 'ok') {
          const filtered = (data.articles || []).filter(a => a.title && a.title !== '[Removed]');
          setArticles(filtered.slice(0, 3)); // Show only 3 articles
        }
      })
      .catch(() => {})
      .finally(() => setArticlesLoading(false));
  }, []);

  return (
    <div className="section-content dashboard">
      {/* Stats Row */}
      <div className="dashboard-stats">
        <div className="stat-card" onClick={() => onNavigate('executive')}>
          <div className="stat-number">{eoCount}</div>
          <div className="stat-label">Presidential Documents</div>
          <div className="stat-sublabel">Since Jan 20, 2025</div>
        </div>
        <div className="stat-card" onClick={() => onNavigate('bills')}>
          <div className="stat-number">{billCount || '—'}</div>
          <div className="stat-label">Bills Tracked</div>
          <div className="stat-sublabel">119th Congress</div>
        </div>
        <div className="stat-card" onClick={() => onNavigate('news')}>
          <div className="stat-number">Live</div>
          <div className="stat-label">News Feed</div>
          <div className="stat-sublabel">Policy News</div>
        </div>
      </div>

      {/* Executive Actions Preview */}
      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h3>Latest Executive Actions</h3>
          <button className="see-all-btn" onClick={() => onNavigate('executive')}>
            See All →
          </button>
        </div>
        {eosLoading ? (
          <div className="loading compact"><div className="spinner"></div></div>
        ) : eos.length > 0 ? (
          <div className="articles-grid">
            {eos.map(doc => (
              <ExecutiveActionCard key={doc.id} action={doc} profile={profile} keywords={keywords} />
            ))}
          </div>
        ) : (
          <p className="no-results compact">No executive actions loaded.</p>
        )}
      </div>

      {/* Bills Preview */}
      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h3>Recent Bills</h3>
          <button className="see-all-btn" onClick={() => onNavigate('bills')}>
            See All →
          </button>
        </div>
        {billsLoading ? (
          <div className="loading compact"><div className="spinner"></div></div>
        ) : bills.length > 0 ? (
          <div className="articles-grid">
            {bills.map(bill => (
              <BillCard
                key={bill.id}
                bill={bill}
                status="Introduced"
                profile={profile}
                keywords={keywords}
              />
            ))}
          </div>
        ) : (
          <div className="no-results compact">
            {hasCongressApiKey()
              ? 'No bills loaded.'
              : 'Add your Congress.gov API key in the Bills tab to track legislation.'}
          </div>
        )}
      </div>

      {/* Latest News Preview */}
      <div className="dashboard-section">
        <div className="dashboard-section-header">
          <h3>Latest Policy News</h3>
          <button className="see-all-btn" onClick={() => onNavigate('news')}>
            See All →
          </button>
        </div>
        {articlesLoading ? (
          <div className="loading compact"><div className="spinner"></div></div>
        ) : articles.length > 0 ? (
          <div className="articles-grid dashboard-news-grid">
            {articles.map((article, index) => (
              <ArticleCard
                key={`${article.url}-${index}`}
                article={article}
                profile={profile}
                dialect="standard"
                keywords={keywords}
              />
            ))}
          </div>
        ) : (
          <p className="no-results compact">No news articles loaded.</p>
        )}
      </div>
    </div>
  );
}
