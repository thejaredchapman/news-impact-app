import { analyzeImpact, analyzeBeneficiaries } from '../utils/impactAnalyzer';
import { gradeExecutiveAction } from '../utils/advisoryGrader';

const TYPE_LABELS = {
  'Executive Order': { short: 'EO', color: '#8b0000' },
  'Presidential Memorandum': { short: 'PM', color: '#1a3a5c' },
  'Proclamation': { short: 'PROC', color: '#4a2060' },
  'Determination': { short: 'DET', color: '#b45309' },
  'Document': { short: 'DOC', color: '#555' },
};

export default function ExecutiveActionCard({ action, profile, keywords = [] }) {
  const impact = analyzeImpact(action, profile, keywords);
  const beneficiaries = analyzeBeneficiaries(action);
  const typeInfo = TYPE_LABELS[action.type] || TYPE_LABELS['Document'];

  // Use enhanced grading system
  const actionGrade = gradeExecutiveAction(action, impact.overallScore);
  const grade = actionGrade.overall;
  const gradeSummary = actionGrade.summary;

  const gradeColor = grade === 'A' ? '#d32f2f' :
    grade === 'B' ? '#f57c00' :
    grade === 'C' ? '#fbc02d' :
    grade === 'D' ? '#388e3c' : '#1565c0';

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    return new Date(dateStr).toLocaleDateString('en-US', {
      month: 'short', day: 'numeric', year: 'numeric',
    });
  };

  return (
    <div className="article-card executive-action-card">
      <div className="article-content">
        <div className="impact-badge" style={{ background: gradeColor }} title={gradeSummary}>
          <span className="impact-emoji">{impact.emoji}</span>
          <span className="impact-grade">{grade}</span>
          <span className="grade-note">Composite</span>
        </div>

        <span className="doc-type-tag" style={{ background: typeInfo.color }}>
          {typeInfo.short} — {action.type}
        </span>

        <div className="article-source">
          <span>Federal Register</span>
          <span className="article-date">{formatDate(action.date)}</span>
        </div>

        {action.eoNumber && (
          <div className="eo-number">Executive Order #{action.eoNumber}</div>
        )}

        <h3 className="article-title">{action.title}</h3>

        {action.abstract && (
          <p className="article-desc">{action.abstract}</p>
        )}

        <div className="topic-tags">
          {impact.topics.filter(t => t !== 'general').map(topic => (
            <span key={topic} className="topic-tag">
              {topic.replace(/_/g, ' ')}
            </span>
          ))}
        </div>

        <div className="impact-bar-container">
          <div className="impact-bar-label">Personal Impact</div>
          <div className="impact-bar-track">
            <div
              className="impact-bar-fill"
              style={{
                width: `${Math.round(impact.overallScore * 100)}%`,
                background: gradeColor,
              }}
            />
          </div>
        </div>

        <div className="beneficiaries">
          {beneficiaries.benefitsmost.length > 0 && (
            <div className="benefits-most">
              <span className="benefits-label">Most Affected</span>
              {beneficiaries.benefitsmost.slice(0, 3).map((b, i) => (
                <span key={i} className="benefit-chip most demo-tooltip">
                  {b.emoji} {b.label}
                  <span className="tooltip-text">{b.explanation}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="card-actions">
          {action.htmlUrl && (
            <a href={action.htmlUrl} target="_blank" rel="noopener noreferrer" className="read-more">
              Full Text →
            </a>
          )}
          {action.pdfUrl && (
            <a href={action.pdfUrl} target="_blank" rel="noopener noreferrer" className="read-more pdf-link">
              PDF →
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
