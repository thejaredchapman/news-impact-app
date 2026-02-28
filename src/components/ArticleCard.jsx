import { useState, useRef } from 'react';
import { analyzeImpact, generateDialectSummary, analyzeBeneficiaries } from '../utils/impactAnalyzer';
import { getSourceBiasFromName, LEAN_LABELS } from '../data/sourceBias';
import MostLeastAffected from './MostLeastAffected';

export default function ArticleCard({ article, profile, dialect, keywords = [] }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const cardRef = useRef(null);

  const impact = analyzeImpact(article, profile, keywords);
  const summaries = generateDialectSummary(article, profile);
  const beneficiaries = analyzeBeneficiaries(article);
  const sourceBias = getSourceBiasFromName(article.source?.name || '');
  const leanInfo = LEAN_LABELS[sourceBias.lean] || LEAN_LABELS['unknown'];

  const handleMouseEnter = (e) => {
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  // Recalibrated color coding to match grading thresholds
  const impactColor = impact.overallScore >= 0.6 ? '#d32f2f' :
    impact.overallScore >= 0.45 ? '#f57c00' :
    impact.overallScore >= 0.3 ? '#fbc02d' :
    impact.overallScore >= 0.15 ? '#388e3c' : '#1565c0';

  const impactPercent = Math.round(impact.overallScore * 100);

  return (
    <div
      className="article-card"
      ref={cardRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Article Image */}
      {article.urlToImage && (
        <div className="article-image">
          <img src={article.urlToImage} alt="" loading="lazy" />
        </div>
      )}

      {/* Article Content */}
      <div className="article-content">
        {/* Source Bias Tag */}
        <div className="source-bias-tag" style={{ background: leanInfo.color }}>
          {sourceBias.emoji} {leanInfo.label}
        </div>

        {/* Impact Grade Badge */}
        <div className="impact-badge" style={{ background: impactColor }}>
          <span className="impact-emoji">{impact.emoji}</span>
          <span className="impact-grade">{impact.grade}</span>
          <span className="impact-percent">{impactPercent}%</span>
        </div>
        <div className="article-source">
          {article.source?.name}
          <span className="article-date">
            {article.publishedAt ? new Date(article.publishedAt).toLocaleDateString() : ''}
          </span>
        </div>
        <h3 className="article-title">{article.title}</h3>
        <p className="article-summary">{summaries[dialect] || summaries.standard}</p>

        {/* Topics */}
        <div className="topic-tags">
          {impact.topics.map((topic) => (
            <span key={topic} className="topic-tag">
              {getTopicEmoji(topic)} {topic.replace(/_/g, ' ')}
            </span>
          ))}
        </div>

        {/* Impact Bar */}
        <div className="impact-bar-container">
          <div className="impact-bar-label">Your Impact Score</div>
          <div className="impact-bar-track">
            <div
              className="impact-bar-fill"
              style={{ width: `${impactPercent}%`, background: impactColor }}
            />
          </div>
        </div>

        {/* Most/Least Affected Demographics */}
        <MostLeastAffected impact={impact} limit={3} compact={true} />

        {/* Beneficiaries */}
        <div className="beneficiaries">
          <div className="benefits-most">
            <span className="benefits-label">🏆 Most Affected:</span>
            {beneficiaries.benefitsmost.slice(0, 3).map((b, i) => (
              <span key={i} className="benefit-chip most">{b.emoji} {b.label}</span>
            ))}
          </div>
          <div className="benefits-least">
            <span className="benefits-label">🤷 Least Affected:</span>
            {beneficiaries.benefitsLeast.slice(0, 3).map((b, i) => (
              <span key={i} className="benefit-chip least">{b.emoji} {b.label}</span>
            ))}
          </div>
        </div>

        <a href={article.url} target="_blank" rel="noopener noreferrer" className="read-more">
          Read Full Article →
        </a>
      </div>

      {/* Hover Tooltip */}
      {showTooltip && (
        <div className="impact-tooltip">
          <div className="tooltip-header">
            <span className="tooltip-grade" style={{ background: impactColor }}>
              {impact.emoji} Grade: {impact.grade}
            </span>
            <span className="tooltip-score">Impact: {impactPercent}%</span>
          </div>

          <div className="tooltip-summary">
            <h4>📝 How This Affects You ({dialect}):</h4>
            <p>{summaries[dialect] || summaries.standard}</p>
          </div>

          <div className="tooltip-breakdown">
            <h4>📊 Impact Breakdown:</h4>
            {Object.entries(impact.breakdown).map(([cat, data]) => (
              <div key={cat} className="breakdown-row">
                <span className="breakdown-label">{formatLabel(cat)}:</span>
                <div className="breakdown-bar-track">
                  <div
                    className="breakdown-bar-fill"
                    style={{ width: `${data.normalized * 100}%` }}
                  />
                </div>
                <span className="breakdown-score">{Math.round(data.normalized * 100)}%</span>
              </div>
            ))}
          </div>

          <div className="tooltip-beneficiaries">
            <h4>🏆 Who's Most Affected:</h4>
            {beneficiaries.benefitsmost.slice(0, 3).map((b, i) => (
              <div key={i} className="tooltip-benefit-row">
                {b.emoji} {b.label} (score: {b.score})
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function getTopicEmoji(topic) {
  const map = {
    economy: '💰', healthcare: '🏥', education: '🎓', military: '🎖️',
    immigration: '🛂', civil_rights: '⚖️', taxes: '🧾', environment: '🌿',
    technology: '💻', housing: '🏠', religion: '🙏', social_security: '👴',
    crime: '🚔', food: '🍎', general: '📰', custom_match: '🎯',
  };
  return map[topic] || '📰';
}

function formatLabel(str) {
  return str.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
}
