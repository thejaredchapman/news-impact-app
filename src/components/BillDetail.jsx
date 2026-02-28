import { useState, useEffect, useMemo } from 'react';
import { fetchBillDetail, fetchBillActions, fetchBillSummaries, fetchBillSubjects, getBillStatus } from '../utils/congress';
import { analyzeImpact, analyzeBeneficiaries, analyzeClassImpact } from '../utils/impactAnalyzer';
import { analyzePork } from '../utils/porkDetector';
import { fetchSponsorFinanceData, detectConflictsOfInterest } from '../utils/fec';

const IMPACT_TABS = [
  { id: 'profile',       label: 'Your Profile' },
  { id: 'mostly',        label: 'Mostly Affects You' },
  { id: 'least',         label: 'Least Affects You' },
  { id: 'lower-class',   label: 'Lower Class' },
  { id: 'middle-class',  label: 'Middle Class' },
  { id: 'upper-class',   label: 'Upper Class' },
];

const STATUS_STEPS = [
  'Introduced',
  'Referred to Committee',
  'In Committee',
  'Passed House',
  'Passed Senate',
  'Signed into Law',
];

export default function BillDetail({ bill, profile, onBack, keywords = [] }) {
  const [detail, setDetail] = useState(null);
  const [actions, setActions] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [subjects, setSubjects] = useState(null);
  const [fecData, setFecData] = useState(null);
  const [fecLoading, setFecLoading] = useState(false);
  const [fecError, setFecError] = useState(null);
  const [impactTab, setImpactTab] = useState('profile');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      setError(null);
      try {
        const [detailData, actionsData, summariesData, subjectsData] = await Promise.all([
          fetchBillDetail(bill.type, bill.number).catch(() => null),
          fetchBillActions(bill.type, bill.number).catch(() => []),
          fetchBillSummaries(bill.type, bill.number).catch(() => []),
          fetchBillSubjects(bill.type, bill.number).catch(() => null),
        ]);
        setDetail(detailData);
        setActions(actionsData);
        setSummaries(summariesData);
        setSubjects(subjectsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadDetail();
  }, [bill.type, bill.number]);

  // Fetch FEC campaign finance data
  useEffect(() => {
    if (!bill.sponsor || bill.sponsor === 'Unknown') return;

    async function loadFecData() {
      setFecLoading(true);
      setFecError(null);
      try {
        const data = await fetchSponsorFinanceData(
          bill.sponsor,
          bill.sponsorState,
          subjects,
          bill.title
        );
        setFecData(data);
      } catch (err) {
        setFecError(err.message);
      } finally {
        setFecLoading(false);
      }
    }

    loadFecData();
  }, [bill.sponsor, bill.sponsorState, bill.title]);

  // Compute conflicts of interest when both FEC data and subjects are available
  const fecConflicts = useMemo(() => {
    if (!fecData?.found || !fecData.topDonors) return [];
    return detectConflictsOfInterest(fecData.topDonors, subjects, bill.title);
  }, [fecData, subjects, bill.title]);

  const currentStatus = getBillStatus(actions);
  const currentStepIndex = STATUS_STEPS.indexOf(currentStatus);

  const summaryText = summaries.length > 0
    ? summaries[summaries.length - 1]?.text || ''
    : '';

  const billForAnalysis = {
    ...bill,
    content: `${bill.title} ${summaryText}`,
    summary: summaryText,
  };

  const impact = analyzeImpact(billForAnalysis, profile, keywords);
  const beneficiaries = analyzeBeneficiaries(billForAnalysis);
  const pork = analyzePork(bill, summaryText, subjects);

  // Sorted breakdown for profile-based tabs
  const breakdownSorted = Object.entries(impact.breakdown)
    .sort((a, b) => b[1].normalized - a[1].normalized);
  const mostlyAffectsYou = breakdownSorted.slice(0, 5);
  const leastAffectsYou  = breakdownSorted.slice(-5).reverse();

  // Class-level impacts
  const lowerClassImpact  = analyzeClassImpact(billForAnalysis, 'poverty');
  const middleClassImpact = analyzeClassImpact(billForAnalysis, 'middle-class');
  const upperClassImpact  = analyzeClassImpact(billForAnalysis, 'wealthy');

  const gradeColor = impact.grade === 'A' ? '#d32f2f' :
    impact.grade === 'B' ? '#f57c00' :
    impact.grade === 'C' ? '#fbc02d' :
    impact.grade === 'D' ? '#388e3c' : '#1565c0';

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  return (
    <div className="section-content bill-detail">
      <button className="back-button" onClick={onBack}>
        ← Back to Bills
      </button>

      <div className="bill-detail-header">
        <span className="bill-type-number-large">
          {bill.type} {bill.number}
        </span>
        <div className="impact-badge large" style={{ background: gradeColor }}>
          <span className="impact-emoji">{impact.emoji}</span>
          <span className="impact-grade">{impact.grade}</span>
          <span className="impact-percent">{Math.round(impact.overallScore * 100)}%</span>
        </div>
      </div>

      <h2 className="bill-detail-title">{bill.title}</h2>

      <div className="bill-detail-meta">
        <span>Sponsor: <strong>{bill.sponsor}</strong></span>
        {bill.introducedDate && <span>Introduced: {formatDate(bill.introducedDate)}</span>}
        {bill.originChamber && <span>Origin: {bill.originChamber}</span>}
      </div>

      {/* Status Timeline */}
      <div className="status-timeline">
        <h3 className="detail-section-title">Bill Progress</h3>
        <div className="timeline-steps">
          {STATUS_STEPS.map((step, i) => (
            <div
              key={step}
              className={`timeline-step ${i <= currentStepIndex ? 'completed' : ''} ${i === currentStepIndex ? 'current' : ''}`}
            >
              <div className="timeline-dot"></div>
              <span className="timeline-label">{step}</span>
              {i < STATUS_STEPS.length - 1 && <div className="timeline-connector"></div>}
            </div>
          ))}
        </div>
      </div>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <p>Loading bill details...</p>
        </div>
      )}

      {error && (
        <div className="error-message">
          <span>{error}</span>
        </div>
      )}

      {/* Summary */}
      {summaryText && (
        <div className="detail-section">
          <h3 className="detail-section-title">Summary</h3>
          <div className="bill-summary-text" dangerouslySetInnerHTML={{ __html: summaryText }} />
        </div>
      )}

      {/* Pork Analysis */}
      <div className="detail-section pork-analysis">
        <h3 className="detail-section-title">Pork Analysis</h3>
        <div className="pork-score-display" style={{ borderColor: pork.color }}>
          <div className="pork-score-header">
            <span className="pork-score-dot" style={{ background: pork.color }}></span>
            <span className="pork-score-label" style={{ color: pork.color }}>
              {pork.label}
            </span>
            <span className="pork-flag-count">
              {pork.flagCount} indicator{pork.flagCount !== 1 ? 's' : ''} detected
            </span>
          </div>
          <p className="pork-summary">{pork.summary}</p>

          {pork.flags.length > 0 && (
            <div className="pork-flags-list">
              {pork.flags.map((flag, i) => (
                <div key={i} className={`pork-flag-item severity-${flag.severity}`}>
                  <span className="pork-flag-type">{flag.type.replace(/_/g, ' ')}</span>
                  <span className="pork-flag-severity">{flag.severity}</span>
                  <p className="pork-flag-message">{flag.message}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Campaign Finance / Conflict of Interest */}
      <div className="detail-section fec-analysis">
        <h3 className="detail-section-title">Campaign Finance</h3>

        {fecLoading && (
          <div className="fec-loading">
            <div className="spinner" style={{ width: 16, height: 16 }}></div>
            <span>Loading campaign finance data...</span>
          </div>
        )}

        {!fecLoading && fecError && (
          <div className="fec-unavailable">
            Campaign finance data unavailable: {fecError}
          </div>
        )}

        {!fecLoading && fecData && !fecData.found && (
          <div className="fec-unavailable">
            No FEC record found for {bill.sponsor}. Sponsor may not be registered as a federal candidate.
          </div>
        )}

        {!fecLoading && fecData?.found && (
          <div className="fec-data">
            <p className="fec-meta">
              Top contributors to <strong>{fecData.candidateName}</strong>
              {fecData.contributionCount > 0 && ` (${fecData.contributionCount} itemized contributions analyzed)`}
            </p>

            {fecData.topDonors.length > 0 && (
              <div className="fec-donors-list">
                {fecData.topDonors.map((donor, i) => (
                  <div key={i} className="fec-donor-row">
                    <span className="fec-donor-rank">{i + 1}</span>
                    <span className="fec-donor-name">{donor.employer}</span>
                    <span className="fec-donor-amount">
                      ${donor.total.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Conflict of Interest Flags */}
            {fecConflicts.length > 0 && (
              <div className="fec-conflicts">
                <h4 className="fec-conflicts-title">Potential Conflicts of Interest</h4>
                {fecConflicts.map((conflict, i) => (
                  <div key={i} className={`fec-conflict-item severity-${conflict.severity}`}>
                    <span className="fec-conflict-donor">{conflict.donor}</span>
                    <span className="fec-conflict-amount">
                      ${conflict.amount.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                    </span>
                    <p className="fec-conflict-message">
                      Top donor industry matches bill topic: {conflict.matchedTopics.join(', ')}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {fecConflicts.length === 0 && fecData.topDonors.length > 0 && (
              <p className="fec-no-conflicts">
                No obvious industry conflicts detected between top donors and bill subject matter.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Impact Analysis - Tabbed Section */}
      <div className="detail-section impact-tabs-section">
        <h3 className="detail-section-title">Impact Analysis</h3>

        {/* Tab Navigation */}
        <div className="detail-tab-nav">
          {IMPACT_TABS.map(tab => (
            <button
              key={tab.id}
              className={`detail-tab-btn ${impactTab === tab.id ? 'active' : ''}`}
              onClick={() => setImpactTab(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Your Profile Tab */}
        {impactTab === 'profile' && (
          <>
            <div className="impact-breakdown-grid">
              {Object.entries(impact.breakdown).map(([category, data]) => (
                <div key={category} className="breakdown-item demo-tooltip">
                  <span className="breakdown-category">
                    {category.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim()}
                  </span>
                  <div className="breakdown-bar-track">
                    <div
                      className="breakdown-bar-fill"
                      style={{ width: `${Math.max(5, data.normalized * 100)}%` }}
                    />
                  </div>
                  <span className="breakdown-score">{Math.round(data.normalized * 100)}%</span>
                  <span className="tooltip-text">{data.explanation}</span>
                </div>
              ))}
            </div>

            <div className="who-is-affected-footer">
              <h4 className="who-affected-title">Population-Level Impact</h4>
              <div className="beneficiaries-detail">
                {beneficiaries.benefitsmost.map((b, i) => (
                  <div key={i} className="beneficiary-row demo-tooltip">
                    <span className="beneficiary-emoji">{b.emoji}</span>
                    <span className="beneficiary-label">{b.label}</span>
                    <span className="beneficiary-score">Impact: {b.score}</span>
                    <span className="tooltip-text">{b.explanation}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Mostly Affects You Tab */}
        {impactTab === 'mostly' && (
          <div className="impact-breakdown-grid">
            {mostlyAffectsYou.map(([category, data]) => (
              <div key={category} className="breakdown-item demo-tooltip">
                <span className="breakdown-category">
                  {category.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim()}
                </span>
                <div className="breakdown-bar-track">
                  <div
                    className="breakdown-bar-fill high-impact"
                    style={{ width: `${Math.max(5, data.normalized * 100)}%` }}
                  />
                </div>
                <span className="breakdown-score">{Math.round(data.normalized * 100)}%</span>
                <span className="tooltip-text">{data.explanation}</span>
              </div>
            ))}
          </div>
        )}

        {/* Least Affects You Tab */}
        {impactTab === 'least' && (
          <div className="impact-breakdown-grid">
            {leastAffectsYou.map(([category, data]) => (
              <div key={category} className="breakdown-item demo-tooltip">
                <span className="breakdown-category">
                  {category.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').trim()}
                </span>
                <div className="breakdown-bar-track">
                  <div
                    className="breakdown-bar-fill low-impact"
                    style={{ width: `${Math.max(5, data.normalized * 100)}%` }}
                  />
                </div>
                <span className="breakdown-score">{Math.round(data.normalized * 100)}%</span>
                <span className="tooltip-text">{data.explanation}</span>
              </div>
            ))}
          </div>
        )}

        {/* Lower Class Tab */}
        {impactTab === 'lower-class' && (
          <div className="class-impact-view">
            <p className="class-impact-score">
              Overall Impact on Lower Class: <strong>{Math.round(lowerClassImpact.normalized * 100)}%</strong>
            </p>
            <div className="class-impact-topics">
              {lowerClassImpact.flags.sort((a, b) => b.score - a.score).map((flag, i) => (
                <div key={i} className="class-topic-row">
                  <span className="class-topic-name">{flag.topic.replace(/_/g, ' ')}</span>
                  <div className="breakdown-bar-track">
                    <div className="breakdown-bar-fill" style={{ width: `${(flag.score / 3) * 100}%` }} />
                  </div>
                  <span className="breakdown-score">{flag.score}/3</span>
                </div>
              ))}
              {lowerClassImpact.flags.length === 0 && (
                <p className="no-impact-msg">This bill has minimal detected impact on lower-income demographics.</p>
              )}
            </div>
          </div>
        )}

        {/* Middle Class Tab */}
        {impactTab === 'middle-class' && (
          <div className="class-impact-view">
            <p className="class-impact-score">
              Overall Impact on Middle Class: <strong>{Math.round(middleClassImpact.normalized * 100)}%</strong>
            </p>
            <div className="class-impact-topics">
              {middleClassImpact.flags.sort((a, b) => b.score - a.score).map((flag, i) => (
                <div key={i} className="class-topic-row">
                  <span className="class-topic-name">{flag.topic.replace(/_/g, ' ')}</span>
                  <div className="breakdown-bar-track">
                    <div className="breakdown-bar-fill" style={{ width: `${(flag.score / 3) * 100}%` }} />
                  </div>
                  <span className="breakdown-score">{flag.score}/3</span>
                </div>
              ))}
              {middleClassImpact.flags.length === 0 && (
                <p className="no-impact-msg">This bill has minimal detected impact on middle-class demographics.</p>
              )}
            </div>
          </div>
        )}

        {/* Upper Class Tab */}
        {impactTab === 'upper-class' && (
          <div className="class-impact-view">
            <p className="class-impact-score">
              Overall Impact on Upper Class: <strong>{Math.round(upperClassImpact.normalized * 100)}%</strong>
            </p>
            <div className="class-impact-topics">
              {upperClassImpact.flags.sort((a, b) => b.score - a.score).map((flag, i) => (
                <div key={i} className="class-topic-row">
                  <span className="class-topic-name">{flag.topic.replace(/_/g, ' ')}</span>
                  <div className="breakdown-bar-track">
                    <div className="breakdown-bar-fill" style={{ width: `${(flag.score / 3) * 100}%` }} />
                  </div>
                  <span className="breakdown-score">{flag.score}/3</span>
                </div>
              ))}
              {upperClassImpact.flags.length === 0 && (
                <p className="no-impact-msg">This bill has minimal detected impact on upper-class demographics.</p>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action History */}
      {actions.length > 0 && (
        <div className="detail-section">
          <h3 className="detail-section-title">Action History</h3>
          <div className="actions-list">
            {actions.slice(0, 20).map((action, i) => (
              <div key={i} className="action-item">
                <span className="action-date">{formatDate(action.actionDate)}</span>
                <span className="action-text">{action.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
