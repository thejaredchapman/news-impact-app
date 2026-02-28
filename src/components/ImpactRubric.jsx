import { IMPACT_RUBRIC } from '../utils/impactAnalyzer';

export default function ImpactRubric({ onClose }) {
  return (
    <div className="rubric-overlay" onClick={onClose}>
      <div className="rubric-modal" onClick={(e) => e.stopPropagation()}>
        <button className="rubric-close" onClick={onClose}>✕</button>
        <h2 className="rubric-title">📋 Impact Grading Rubric</h2>
        <p className="rubric-subtitle">
          How we measure news impact on your life based on your demographic profile
        </p>

        <div className="rubric-grid">
          {IMPACT_RUBRIC.map((item) => (
            <div
              key={item.grade}
              className="rubric-item"
              style={{ borderLeftColor: item.color }}
            >
              <div className="rubric-item-header">
                <span className="rubric-emoji">{item.emoji}</span>
                <span className="rubric-grade" style={{ color: item.color }}>
                  Grade {item.grade}
                </span>
                <span className="rubric-range">{item.range}</span>
              </div>
              <div className="rubric-item-label" style={{ color: item.color }}>
                {item.label}
              </div>
              <p className="rubric-item-desc">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="rubric-factors">
          <h3>📊 Factors We Analyze:</h3>
          <div className="factors-grid">
            <div className="factor">👤 Gender</div>
            <div className="factor">🌍 Race/Ethnicity</div>
            <div className="factor">💰 Socioeconomic Status</div>
            <div className="factor">🎓 Education Level</div>
            <div className="factor">🙏 Religion</div>
            <div className="factor">🎖️ Military Status</div>
            <div className="factor">🎂 Age Group</div>
            <div className="factor">♿ Disability Status</div>
            <div className="factor">🏠 Housing Status</div>
            <div className="factor">💼 Employment</div>
          </div>
        </div>

        <div className="rubric-note">
          <strong>Note:</strong> Impact scores are estimates based on topic analysis and general
          demographic trends. Individual circumstances may vary. Hover over any article to see
          your personalized breakdown.
        </div>
      </div>
    </div>
  );
}
