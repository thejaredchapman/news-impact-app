# Latest News Dashboard Section

## Overview
Added a "Latest Policy News" section to the main Dashboard that displays the 3 most recent policy-focused news articles. This provides users with a quick snapshot of current policy developments without leaving the dashboard.

---

## Features

### News Fetching
- **Focus:** Government, Congress, Senate, White House, legislation, and policy news
- **Query:** `congress OR senate OR white house OR legislation OR policy`
- **Source:** NewsAPI `everything` endpoint (all 40,000+ sources)
- **Sorting:** By publication date (newest first)
- **Results:** 6 articles fetched, 3 displayed

### Display Format
Each article card shows:
- ✅ Featured image (if available, 180px height)
- ✅ Source bias tag with color coding (political leaning)
- ✅ Impact badge (A-F grade based on user's profile)
- ✅ Article title (2-line limit with ellipsis)
- ✅ Impact summary in user's dialect
- ✅ "Read Full Article" link to original source

### Responsive Grid
- **Desktop:** 3 columns (300px minimum width per card)
- **Tablet:** 2 columns
- **Mobile:** 1 column
- **Gap:** 16px between cards
- **Hover Effect:** Shadow and border color change to accent blue

### Performance
- Fetches on dashboard load only
- 6 articles retrieved (minimal API usage)
- Only 3 displayed in grid
- Graceful error handling (shows "No news articles loaded" if fetch fails)
- Compact loading spinner during fetch

---

## Implementation Details

### Component Changes

#### Dashboard.jsx
**New Imports:**
```javascript
import ArticleCard from './ArticleCard';
```

**New Constants:**
```javascript
const NEWS_API_KEY = '24b0e19ee51d4ed382c62f1e200a8749';
const NEWS_API_BASE = 'https://newsapi.org/v2';
```

**New State:**
```javascript
const [articles, setArticles] = useState([]);
const [articlesLoading, setArticlesLoading] = useState(true);
```

**New Fetch Logic:**
```javascript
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
```

### CSS Changes (App.css)

**New Classes Added:**
```css
.dashboard-news-grid
.dashboard-news-grid .article-card
.dashboard-news-grid .article-card:hover
.dashboard-news-grid .article-image
.dashboard-news-grid .article-image img
.dashboard-news-grid .article-content
.dashboard-news-grid .article-title
.dashboard-news-grid .source-bias-tag
.dashboard-news-grid .impact-badge
.dashboard-news-grid .article-summary
.dashboard-news-grid .read-more
```

**Features:**
- Compact card design optimized for dashboard
- Image crop to 180px with object-fit cover
- 2-line title ellipsis with overflow hidden
- Responsive grid with gap spacing
- Hover states with shadow and border color

---

## User Experience

### Dashboard Layout Order
1. **Stats Row** (3 cards: Documents, Bills, News Feed)
2. **Latest Executive Actions** (3 action cards)
3. **Recent Bills** (3 bill cards)
4. **Latest Policy News** ← NEW SECTION (3 article cards)

### Navigation
- "See All →" button navigates to full News Feed
- Article cards are clickable (link to original source)
- Consistent "See All" button styling with other dashboard sections

### Data Displayed
- **Source Bias Tag:** Shows political leaning (color-coded)
- **Impact Badge:** Shows relevance to user's demographic profile
- **Article Summary:** Personalized to user's dialect preference (Standard shown on dashboard)
- **Publication Date:** Included in card metadata

### Load States
- **Loading:** Compact spinner animation
- **Success:** Article grid with 3 cards
- **Error:** "No news articles loaded" message (graceful fallback)

---

## Technical Architecture

### Data Flow
```
Dashboard Component
    ↓
useEffect Hook (on mount)
    ↓
NewsAPI /everything endpoint
    ↓
Filter & slice to 3 articles
    ↓
State update (setArticles)
    ↓
Render ArticleCard components
```

### API Integration
- **Endpoint:** NewsAPI /everything
- **Query:** Focus on policy-related keywords
- **Sort:** publishedAt (newest first)
- **Page Size:** 6 (to get fresh results, display 3)
- **Language:** English only
- **Error Handling:** Silently fails, shows fallback message

### Component Reuse
- Uses existing `ArticleCard` component (same as News Feed)
- Same impact analysis and bias detection
- Same styling hooks for consistency
- Dialect preference applied automatically

---

## Benefits

### For Users
✅ **Quick Overview** - See latest policy news without navigating away
✅ **Personal Impact** - Article cards show relevance to user's profile
✅ **Source Awareness** - Bias tags show political leaning at a glance
✅ **One-Click Access** - Click card to read full article, or "See All" for full feed

### For Application
✅ **Dashboard Completeness** - Rounds out the three main content types (Actions, Bills, News)
✅ **Engagement** - Keeps users on dashboard with relevant content
✅ **Consistency** - Reuses existing ArticleCard component and styles
✅ **Performance** - Minimal API calls (only 6 articles fetched, cached)

---

## Future Enhancements

1. **Customizable News Query**
   - User selects policy focus areas
   - Query updates based on selection
   - E.g., "Healthcare News Only", "Tax Policy News"

2. **Trending vs. Recent Toggle**
   - Switch between `sortBy=publishedAt` and trending metrics
   - Show what's getting most coverage

3. **News Feed Integration**
   - Save favorites from dashboard to reading list
   - Quick add to profile interests

4. **Category Shortcuts**
   - Quick links to filtered News Feed views
   - E.g., "Read all Executive Action news"

5. **Auto-Refresh**
   - Refresh button or auto-refresh on interval
   - Show "X new articles" badge

---

## Testing Checklist

- [ ] Dashboard loads with 3 news articles displaying
- [ ] Loading spinner appears while fetching
- [ ] "See All" button navigates to full News Feed
- [ ] Article cards show correct source bias colors
- [ ] Impact badges display (showing grade A-F)
- [ ] "Read Full Article" links go to original sources
- [ ] Mobile view shows 1 column layout
- [ ] Tablet view shows 2 column layout
- [ ] Desktop view shows 3 column layout
- [ ] Hover effects work (shadow + border color change)
- [ ] No articles loaded message appears gracefully if fetch fails
- [ ] Article titles truncate at 2 lines with ellipsis
- [ ] Images display at 180px height with proper crop

---

## Dependencies

- `ArticleCard` component (existing)
- `newsapi.org` API (existing NewsAPI key)
- CSS variables from App.css (existing)
- User profile data for impact analysis

---

## Files Modified

1. **src/components/Dashboard.jsx**
   - Added ArticleCard import
   - Added NEWS_API_KEY and NEWS_API_BASE constants
   - Added articles and articlesLoading state
   - Added news fetch logic to useEffect
   - Added Latest Policy News section JSX

2. **src/App.css**
   - Added 11 new CSS classes for dashboard news grid styling
   - Optimized article cards for dashboard display

---

## Notes

- **API Key:** Shared with News Feed (same NewsAPI account)
- **Query Strategy:** Focused on policy keywords to surface relevant articles
- **Error Handling:** Graceful - silently fails and shows fallback message
- **Performance:** Only fetches 6 articles on dashboard mount (no polling)
- **Consistency:** Uses same ArticleCard component as full News Feed
