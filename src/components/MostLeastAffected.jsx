import { getAffectedDemographics } from '../utils/impactAnalyzer';

/**
 * Displays which demographic groups are most and least affected by an article/bill/action
 * Helps users quickly understand who this content impacts
 */
export default function MostLeastAffected({ impact, limit = 3, compact = false }) {
  const { mostAffected, leastAffected } = getAffectedDemographics(impact, limit);

  if (!mostAffected.length && !leastAffected.length) {
    return null;
  }

  return (
    <div className={`most-least-affected ${compact ? 'compact' : ''}`}>
      {mostAffected.length > 0 && (
        <div className="affected-group most-affected">
          <h4 className="affected-title">🏆 Most Affects:</h4>
          <div className="affected-list">
            {mostAffected.map((demo) => (
              <div key={demo.category} className="affected-item">
                <span className="demo-name">{formatDemoCategory(demo.category)}</span>
                <div className="demo-bar-track">
                  <div
                    className="demo-bar-fill most"
                    style={{ width: `${demo.normalized * 100}%` }}
                    title={demo.explanation}
                  />
                </div>
                <span className="demo-percent">{Math.round(demo.normalized * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {leastAffected.length > 0 && (
        <div className="affected-group least-affected">
          <h4 className="affected-title">🤷 Least Affects:</h4>
          <div className="affected-list">
            {leastAffected.map((demo) => (
              <div key={demo.category} className="affected-item">
                <span className="demo-name">{formatDemoCategory(demo.category)}</span>
                <div className="demo-bar-track">
                  <div
                    className="demo-bar-fill least"
                    style={{ width: `${demo.normalized * 100}%` }}
                    title={demo.explanation}
                  />
                </div>
                <span className="demo-percent">{Math.round(demo.normalized * 100)}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function formatDemoCategory(cat) {
  return cat
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, s => s.toUpperCase());
}
