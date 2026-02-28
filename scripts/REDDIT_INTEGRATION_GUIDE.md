# Reddit Integration Guide

## Files Created

1. **reddit_scraper.py** - Python script to fetch articles from r/suppressed_news
2. **reddit_articles_api.js** - Node.js API server to serve articles with filtering
3. **reddit_requirements.txt** - Python dependencies
4. **REDDIT_SETUP.md** - Detailed setup instructions (start here!)

## Quick Start

### Step 1: Set up Reddit API Credentials
Follow instructions in **REDDIT_SETUP.md** to:
- Create a Reddit account
- Register a developer app
- Store credentials in `.env` file

### Step 2: Run the Scraper
```bash
cd scripts
pip install -r reddit_requirements.txt
python reddit_scraper.py 100  # Fetch 100 posts
```

This generates `reddit_articles.json` with 2 categories:
- "American Underreported" 🇺🇸
- "Intl Underreported" 🌍

### Step 3: Start the API Server
In a separate terminal:
```bash
cd scripts
node reddit_articles_api.js
```

Server runs on `http://localhost:3001`

## API Endpoints

### Get Articles with Filters
```
GET /articles
GET /articles?category=American%20Underreported
GET /articles?search=economy
GET /articles?sort=trending
GET /articles?minScore=50
GET /articles?page=2&limit=20
```

### Get Statistics
```
GET /stats
```

Response:
```json
{
  "total": 156,
  "byCategory": {
    "American Underreported": 94,
    "Intl Underreported": 62
  },
  "topAuthors": [
    ["author1", 8],
    ["author2", 6]
  ],
  "lastUpdated": "2026-02-28T14:22:33.456Z"
}
```

### Get Single Article
```
GET /articles/{reddit_id}
```

## Integration with React App

### Add to App.jsx or News Component
```javascript
import { useState, useEffect } from 'react';

function RedditNewsFeed() {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState('American Underreported');
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    fetch(`http://localhost:3001/articles?category=${encodeURIComponent(category)}&page=${page}`)
      .then(res => res.json())
      .then(data => setArticles(data.articles))
      .finally(() => setLoading(false));
  }, [category, page]);

  return (
    <div className="reddit-feed">
      <div className="category-filter">
        <button
          onClick={() => { setCategory('American Underreported'); setPage(1); }}
          className={category === 'American Underreported' ? 'active' : ''}
        >
          🇺🇸 American Underreported
        </button>
        <button
          onClick={() => { setCategory('Intl Underreported'); setPage(1); }}
          className={category === 'Intl Underreported' ? 'active' : ''}
        >
          🌍 International Underreported
        </button>
      </div>

      {loading && <div className="loading">Loading articles...</div>}

      <div className="articles-list">
        {articles.map(article => (
          <article key={article.source.reddit_id} className="article-card">
            <h3>{article.title}</h3>
            <a href={article.url} target="_blank" rel="noopener noreferrer">
              Read Article →
            </a>
            <div className="article-meta">
              <span>📊 {article.source.score} upvotes</span>
              <span>💬 {article.num_comments} comments</span>
              <a href={article.source.reddit_url} target="_blank">
                r/suppressed_news
              </a>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export default RedditNewsFeed;
```

## Scheduling Regular Updates

### Option 1: Node.js Cron Job
```bash
npm install node-cron
```

Add to your Express app:
```javascript
import cron from 'node-cron';
import { execSync } from 'child_process';

// Run scraper every 6 hours
cron.schedule('0 */6 * * *', () => {
  console.log('Running Reddit scraper...');
  execSync('python scripts/reddit_scraper.py 200', {
    cwd: process.cwd()
  });
  console.log('Scraper complete');
});
```

### Option 2: GitHub Actions
Create `.github/workflows/reddit-scraper.yml`:
```yaml
name: Scrape Reddit News

on:
  schedule:
    - cron: '0 */6 * * *'  # Every 6 hours
  workflow_dispatch:

jobs:
  scrape:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - uses: actions/setup-python@v2
        with:
          python-version: '3.9'
      - name: Install dependencies
        run: pip install -r scripts/reddit_requirements.txt
      - name: Run scraper
        env:
          REDDIT_CLIENT_ID: ${{ secrets.REDDIT_CLIENT_ID }}
          REDDIT_CLIENT_SECRET: ${{ secrets.REDDIT_CLIENT_SECRET }}
        run: python scripts/reddit_scraper.py 500
      - name: Commit and push
        run: |
          git config user.name "Reddit Scraper Bot"
          git config user.email "bot@example.com"
          git add scripts/reddit_articles.json
          git commit -m "Update Reddit articles" || true
          git push
```

## Troubleshooting

### "Article not found" when scraping
- Check that r/suppressed_news is accessible (try visiting in browser)
- Increase post limit: `python reddit_scraper.py 500`
- Some posts might be deleted/removed after posting

### API returns empty list
- Make sure `reddit_articles.json` exists in `scripts/` folder
- Run scraper first: `python reddit_scraper.py 100`
- Check file permissions

### Rate limiting or timeouts
- Reddit API limits: ~3,600 requests/hour for authenticated scripts
- Current scraper takes ~30 seconds for 100 posts
- For frequent updates, use background jobs and cache results

## Data Structure

Each article includes:
```json
{
  "title": "Article Title",
  "url": "https://original-source.com/article",
  "source": {
    "type": "reddit",
    "subreddit": "r/suppressed_news",
    "reddit_url": "https://reddit.com/r/suppressed_news/...",
    "reddit_id": "abc123",
    "posted_at": "2026-02-28T10:30:45Z",
    "author": "username",
    "score": 456,
    "upvotes": 789,
    "downvotes": 333
  },
  "category": "American Underreported",
  "flair": "Politics",
  "num_comments": 42,
  "scraped_at": "2026-02-28T14:22:33Z"
}
```

## Next Steps

1. **Set up credentials** → Follow REDDIT_SETUP.md
2. **Test scraper** → `python reddit_scraper.py 50`
3. **Start API server** → `node reddit_articles_api.js`
4. **Test endpoint** → Visit `http://localhost:3001/stats` in browser
5. **Integrate into React** → Add RedditNewsFeed component to your app
6. **Set up scheduling** → Choose cron or GitHub Actions option
