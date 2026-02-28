# Most Affected / Least Affected Sections

## Overview
Adds "Most Affected" and "Least Affected" demographic breakdowns to all content types (News, Bills, Executive Actions, Dashboard), helping users quickly see which populations are most impacted.

---

## Implementation Strategy

### 1. Helper Function: `getAffectedDemographics()`
**File:** `src/utils/impactAnalyzer.js`

```javascript
export function getAffectedDemographics(impact, profile = null) {
  // impact.breakdown = { gender: {...}, race: {...}, socioeconomic: {...}, ... }

  // Convert breakdown to array with category names
  const demographics = Object.entries(impact.breakdown).map(([category, data]) => ({
    category,
    normalized: data.normalized,
    score: data.score,
    max: data.max,
    explanation: data.explanation,
  }));

  // Sort by impact score
  const sorted = demographics.sort((a, b) => b.normalized - a.normalized);

  return {
    mostAffected: sorted.slice(0, 3),      // Top 3 most impacted
    leastAffected: sorted.slice(-3).reverse(), // Bottom 3, reversed to show least-to-more
    all: sorted,
  };
}
```

---

## Section 1: News Feed Articles

### Component: `MostLeastAffected.jsx`
**Shows:** Which demographics each article impacts most/least

```javascript
import { getAffectedDemographics } from '../utils/impactAnalyzer';

export default function MostLeastAffected({ impact }) {
  const { mostAffected, leastAffected } = getAffectedDemographics(impact);

  return (
    <div className="most-least-affected">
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
                />
              </div>
              <span className="demo-percent">{Math.round(demo.normalized * 100)}%</span>
            </div>
          ))}
        </div>
      </div>

      <div className="affected-group least-affected">
        <h4 className="affected-title">🤷 Least Affects:</h4>
        <div className="affected-list">
          {leastAffected.length > 0 ? (
            leastAffected.map((demo) => (
              <div key={demo.category} className="affected-item">
                <span className="demo-name">{formatDemoCategory(demo.category)}</span>
                <div className="demo-bar-track">
                  <div
                    className="demo-bar-fill least"
                    style={{ width: `${demo.normalized * 100}%` }}
                  />
                </div>
                <span className="demo-percent">{Math.round(demo.normalized * 100)}%</span>
              </div>
            ))
          ) : (
            <p className="no-data">No data available</p>
          )}
        </div>
      </div>
    </div>
  );
}

function formatDemoCategory(cat) {
  return cat
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^./, s => s.toUpperCase());
}
```

### Integration: ArticleCard.jsx
Add to article card before "Read Full Article" link:

```javascript
import MostLeastAffected from './MostLeastAffected';

// Inside ArticleCard JSX, after impact bar:
<div className="most-least-affected-section">
  <MostLeastAffected impact={impact} />
</div>
```

### CSS: App.css
```css
/* Most/Least Affected Sections */
.most-least-affected {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
  margin: 16px 0;
  padding: 12px 0;
  border-top: 1px solid var(--border-light);
  border-bottom: 1px solid var(--border-light);
}

.affected-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.affected-title {
  font-size: 0.75rem;
  font-weight: 700;
  text-transform: uppercase;
  color: var(--text-secondary);
  margin: 0;
  letter-spacing: 0.5px;
}

.affected-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.affected-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.75rem;
}

.demo-name {
  width: 80px;
  text-align: right;
  color: var(--text-secondary);
  flex-shrink: 0;
}

.demo-bar-track {
  flex: 1;
  height: 6px;
  background: var(--border-light);
  border-radius: 3px;
  overflow: hidden;
}

.demo-bar-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.demo-bar-fill.most {
  background: linear-gradient(90deg, #d32f2f, #ff8a80);
}

.demo-bar-fill.least {
  background: linear-gradient(90deg, #2e7d32, #81c784);
}

.demo-percent {
  width: 35px;
  text-align: right;
  color: var(--text-secondary);
  font-weight: 600;
  flex-shrink: 0;
}

.no-data {
  font-size: 0.75rem;
  color: var(--text-secondary);
  font-style: italic;
  margin: 4px 0;
}

/* Responsive */
@media (max-width: 768px) {
  .most-least-affected {
    grid-template-columns: 1fr;
    gap: 12px;
  }
}

@media (max-width: 480px) {
  .demo-name {
    width: 60px;
    font-size: 0.65rem;
  }

  .affected-item {
    gap: 6px;
  }

  .demo-percent {
    width: 30px;
    font-size: 0.65rem;
  }
}
```

---

## Section 2: Bills Tracker

### Integration: BillCard.jsx
Add after status tags, before impact badge:

```javascript
import MostLeastAffected from './MostLeastAffected';

// Inside BillCard JSX, after status/type info:
<div className="bill-affected-section">
  <MostLeastAffected impact={impact} />
</div>
```

### CSS Addition
```css
.bill-affected-section {
  margin: 8px 0;
}

.bill-affected-section .most-least-affected {
  padding: 0;
  border: none;
  margin: 0;
  grid-template-columns: 1fr;  /* Single column in bills */
  gap: 8px;
}

.bill-affected-section .affected-group {
  background: var(--bg-secondary);
  padding: 6px;
  border-radius: 4px;
}

.bill-affected-section .affected-title {
  font-size: 0.7rem;
}

.bill-affected-section .affected-item {
  font-size: 0.7rem;
}
```

---

## Section 3: Executive Actions

### Integration: ExecutiveActionCard.jsx
Add same as bills:

```javascript
import MostLeastAffected from './MostLeastAffected';

// After action type tag:
<div className="action-affected-section">
  <MostLeastAffected impact={impact} />
</div>
```

### CSS Addition
```css
.action-affected-section {
  margin: 8px 0;
}

.action-affected-section .most-least-affected {
  padding: 0;
  border: none;
  margin: 0;
  grid-template-columns: 1fr;
  gap: 8px;
}

.action-affected-section .affected-group {
  background: var(--bg-secondary);
  padding: 6px;
  border-radius: 4px;
}
```

---

## Section 4: Dashboard Summary Cards

### New Component: `DashboardDemographicsSummary.jsx`
**Shows:** Aggregate most/least affected across dashboard content

```javascript
import { useState, useEffect } from 'react';
import { analyzeImpact, getAffectedDemographics } from '../utils/impactAnalyzer';

export default function DashboardDemographicsSummary({ eos, bills, articles, profile }) {
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    if (!eos.length && !bills.length && !articles.length) {
      setSummary(null);
      return;
    }

    // Aggregate impacts
    const allImpacts = [];

    eos.forEach(eo => {
      const impact = analyzeImpact(eo, profile);
      allImpacts.push(impact);
    });

    bills.forEach(bill => {
      const impact = analyzeImpact(bill, profile);
      allImpacts.push(impact);
    });

    articles.forEach(article => {
      const impact = analyzeImpact(article, profile);
      allImpacts.push(impact);
    });

    if (allImpacts.length === 0) {
      setSummary(null);
      return;
    }

    // Aggregate demographics
    const aggregated = {};
    const categoryCount = {};

    for (const impact of allImpacts) {
      for (const [category, data] of Object.entries(impact.breakdown)) {
        if (!aggregated[category]) {
          aggregated[category] = { normalized: 0, score: 0, max: 0, count: 0 };
          categoryCount[category] = 0;
        }
        aggregated[category].normalized += data.normalized;
        aggregated[category].score += data.score;
        aggregated[category].max += data.max;
        categoryCount[category]++;
      }
    }

    // Average the scores
    for (const category in aggregated) {
      aggregated[category].normalized /= categoryCount[category];
    }

    // Sort and extract
    const sorted = Object.entries(aggregated)
      .map(([category, data]) => ({
        category,
        normalized: data.normalized,
        score: data.score,
        max: data.max,
      }))
      .sort((a, b) => b.normalized - a.normalized);

    setSummary({
      mostAffected: sorted.slice(0, 5),
      leastAffected: sorted.slice(-5).reverse(),
    });
  }, [eos, bills, articles, profile]);

  if (!summary) return null;

  return (
    <div className="dashboard-section demographics-summary">
      <div className="dashboard-section-header">
        <h3>📊 Who's Most Affected by Recent News</h3>
      </div>

      <div className="demographics-grid">
        <div className="demographics-group">
          <h4>🏆 Most Affected Groups</h4>
          <div className="demographics-list">
            {summary.mostAffected.map((demo) => (
              <div key={demo.category} className="demographic-row">
                <span className="demo-label">{formatDemo(demo.category)}</span>
                <div className="demo-bar-track">
                  <div
                    className="demo-bar-fill"
                    style={{
                      width: `${demo.normalized * 100}%`,
                      background: `hsl(${Math.round(demo.normalized * 120)}, 70%, 50%)`,
                    }}
                  />
                </div>
                <span className="demo-value">{Math.round(demo.normalized * 100)}%</span>
              </div>
            ))}
          </div>
        </div>

        <div className="demographics-group">
          <h4>🤷 Least Affected Groups</h4>
          <div className="demographics-list">
            {summary.leastAffected.length > 0 ? (
              summary.leastAffected.map((demo) => (
                <div key={demo.category} className="demographic-row">
                  <span className="demo-label">{formatDemo(demo.category)}</span>
                  <div className="demo-bar-track">
                    <div
                      className="demo-bar-fill"
                      style={{
                        width: `${demo.normalized * 100}%`,
                        background: `hsl(120, 50%, ${100 - demo.normalized * 50}%)`,
                      }}
                    />
                  </div>
                  <span className="demo-value">{Math.round(demo.normalized * 100)}%</span>
                </div>
              ))
            ) : (
              <p>No data</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function formatDemo(cat) {
  return cat.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^./, s => s.toUpperCase());
}
```

### Integration: Dashboard.jsx
Add after "Latest Policy News" section:

```javascript
import DashboardDemographicsSummary from './DashboardDemographicsSummary';

// At end of Dashboard JSX:
<DashboardDemographicsSummary
  eos={eos}
  bills={bills}
  articles={articles}
  profile={profile}
/>
```

### CSS Addition
```css
.demographics-summary {
  background: var(--bg-secondary);
  border-radius: var(--radius);
  padding: 16px;
}

.demographics-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.demographics-group {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.demographics-group h4 {
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.demographics-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.demographic-row {
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 0.85rem;
}

.demo-label {
  min-width: 120px;
  color: var(--text-secondary);
  font-weight: 500;
}

.demo-bar-track {
  flex: 1;
  height: 8px;
  background: var(--border-light);
  border-radius: 4px;
  overflow: hidden;
}

.demo-bar-fill {
  height: 100%;
  transition: width 0.3s ease;
  border-radius: 4px;
}

.demo-value {
  min-width: 45px;
  text-align: right;
  font-weight: 600;
  color: var(--text-primary);
}

@media (max-width: 768px) {
  .demographics-grid {
    grid-template-columns: 1fr;
  }
}
```

---

## Data Structure

### Affected Demographics Object
```javascript
{
  mostAffected: [
    {
      category: "socioeconomic",
      normalized: 0.85,  // 0-1 scale
      score: 25,         // Raw points
      max: 30,           // Max possible
      explanation: "This policy heavily impacts low-income communities..."
    },
    // ... more items
  ],
  leastAffected: [
    {
      category: "religion",
      normalized: 0.15,
      // ...
    },
    // ...
  ]
}
```

---

## Display Logic

### Most Affected
- Shows top 3 demographics (or top 5 in dashboard)
- Sorted HIGH to LOW impact
- Red gradient background (indicating high impact)
- Use case: "Which groups are most affected?"

### Least Affected
- Shows bottom 3 demographics (or bottom 5 in dashboard)
- Sorted LOW to HIGH impact (reversed)
- Green gradient background (indicating low impact)
- Use case: "Who should pay attention less?"

---

## Implementation Checklist

- [ ] Add `getAffectedDemographics()` helper to impactAnalyzer.js
- [ ] Create `MostLeastAffected.jsx` component
- [ ] Integrate into ArticleCard.jsx
- [ ] Integrate into BillCard.jsx
- [ ] Integrate into ExecutiveActionCard.jsx
- [ ] Create DashboardDemographicsSummary.jsx
- [ ] Integrate into Dashboard.jsx
- [ ] Add all CSS to App.css
- [ ] Test responsive layout on mobile/tablet
- [ ] Verify colors work with all 5 themes
- [ ] Test with profiles (filled vs. empty)

---

## User Experience Flow

**User without profile:**
- Sees articles/bills/actions with 0% impact (before fixes)
- Now sees base relevance + most/least affected groups
- Helps them understand who would be affected

**User with filled profile:**
- Sees personalized impact scores
- Most/least affected shows which demographic categories matter most for them
- Helps them understand broader context

**Dashboard view:**
- Quick overview of "who's affected most" across all recent news
- Guides attention to relevant demographic groups
- Informs which groups to follow more closely

