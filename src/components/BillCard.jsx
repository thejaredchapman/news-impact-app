import { analyzeImpact } from '../utils/impactAnalyzer';
import { gradeBill } from '../utils/advisoryGrader';

const STATUS_COLORS = {
  'Introduced': '#9e9e9e',
  'Referred to Committee': '#7986cb',
  'In Committee': '#5c6bc0',
  'Passed House': '#42a5f5',
  'Passed Senate': '#26c6da',
  'Passed Both Chambers': '#66bb6a',
  'Signed into Law': '#2e7d32',
  'Vetoed': '#d32f2f',
};

const PARTY_COLORS = {
  'D': '#283593',
  'R': '#c62828',
  'I': '#7b1fa2',
};

export default function BillCard({ bill, status, pork, profile, subjects, onSelect, keywords = [] }) {
  const impact = analyzeImpact(bill, profile, keywords);

  // Use enhanced grading system
  const billGrade = gradeBill(bill, impact.overallScore, pork, subjects);
  const grade = billGrade.overall;
  const gradeSummary = billGrade.summary;

  const gradeColor = grade === 'A' ? '#d32f2f' :
    grade === 'B' ? '#f57c00' :
    grade === 'C' ? '#fbc02d' :
    grade === 'D' ? '#388e3c' : '#1565c0';

  const statusColor = STATUS_COLORS[status] || '#9e9e9e';
  const partyColor = PARTY_COLORS[bill.sponsorParty] || '#555';

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  return (
    <div className="article-card bill-card" onClick={() => onSelect && onSelect(bill)}>
      <div className="article-content">
        <div className="impact-badge" style={{ background: gradeColor }} title={gradeSummary}>
          <span className="impact-emoji">{impact.emoji}</span>
          <span className="impact-grade">{grade}</span>
          <span className="grade-note">Composite</span>
        </div>

        <div className="bill-header-row">
          <span className="bill-type-number">
            {bill.type} {bill.number}
          </span>
          <span className="bill-status-tag" style={{ background: statusColor }}>
            {status}
          </span>
        </div>

        <h3 className="article-title bill-title">{bill.title}</h3>

        <div className="bill-meta">
          <span className="bill-sponsor" style={{ borderColor: partyColor }}>
            <span className="party-dot" style={{ background: partyColor }}></span>
            {bill.sponsor}
            {bill.sponsorParty && ` (${bill.sponsorParty})`}
            {bill.sponsorState && `-${bill.sponsorState}`}
          </span>
          <span className="bill-date">{formatDate(bill.introducedDate)}</span>
        </div>

        {bill.latestActionText && (
          <p className="bill-latest-action">
            <strong>Latest:</strong> {bill.latestActionText}
          </p>
        )}

        {pork && pork.score !== 'unknown' && (
          <div className="pork-indicator" style={{ borderColor: pork.color }}>
            <span className="pork-dot" style={{ background: pork.color }}></span>
            <span className="pork-label" style={{ color: pork.color }}>{pork.label}</span>
            {pork.flagCount > 0 && (
              <span className="pork-count">{pork.flagCount} flag{pork.flagCount !== 1 ? 's' : ''}</span>
            )}
          </div>
        )}

        <div className="topic-tags">
          {impact.topics.filter(t => t !== 'general').map(topic => (
            <span key={topic} className="topic-tag">
              {topic.replace(/_/g, ' ')}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
