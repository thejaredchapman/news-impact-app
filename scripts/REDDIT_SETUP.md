# Reddit Scraper Setup Guide

## Overview
The `reddit_scraper.py` script uses the official Reddit API (via PRAW) to scrape articles from r/suppressed_news and filter them into "American Underreported" and "Intl Underreported" categories, adding Reddit source metadata to each article.

## Why Use the Reddit API?
- **Legal & Ethical**: Complies with Reddit's Terms of Service
- **Reliable**: Official API endpoints are stable and documented
- **Rate-limited**: Respects Reddit's usage limits
- **Metadata-rich**: Access to voting, comments, timestamps, etc.

## Prerequisites
- Python 3.8+
- pip package manager
- Reddit developer account credentials

## Installation

### 1. Install Dependencies
```bash
cd scripts
pip install -r reddit_requirements.txt
```

Or manually:
```bash
pip install praw
```

### 2. Set Up Reddit API Credentials

#### Step A: Create a Reddit Account (if you don't have one)
Go to https://www.reddit.com/register and create an account.

#### Step B: Create an Application
1. Go to https://www.reddit.com/prefs/apps
2. Click "Create Another App" (or "Create App" if first time)
3. Fill in:
   - **name**: "News Impact App" (or any name)
   - **app type**: Select "script"
   - **description**: "Article scraper for suppressed news analysis"
   - **about url**: (optional)
   - **redirect uri**: (optional for script type)
4. Click "Create app"
5. You'll see a screen with:
   - **Client ID**: Under the app name (looks like a random string)
   - **Client Secret**: Next to "secret" button (click to reveal)

#### Step C: Add Credentials to Environment
Create a `.env` file in the `scripts/` directory:

```env
REDDIT_CLIENT_ID=your_client_id_here
REDDIT_CLIENT_SECRET=your_client_secret_here
REDDIT_USER_AGENT=NewsImpactApp/1.0
```

**Important**: Do NOT commit `.env` to git. Add to `.gitignore`:
```
scripts/.env
```

### 3. Load Environment Variables (Optional but Recommended)
If using Python directly without a .env loader:
```bash
export REDDIT_CLIENT_ID="your_client_id"
export REDDIT_CLIENT_SECRET="your_client_secret"
export REDDIT_USER_AGENT="NewsImpactApp/1.0"
```

Or use python-dotenv in the script:
```bash
pip install python-dotenv
```
Then modify the top of `reddit_scraper.py`:
```python
from dotenv import load_dotenv
load_dotenv()
```

## Usage

### Basic Usage (default: 100 posts, JSON output)
```bash
python reddit_scraper.py
```

### Custom Post Limit
```bash
python reddit_scraper.py 500
```

### Export to CSV
```bash
python reddit_scraper.py 100 csv
```

### Output Files
- `reddit_articles.json` - Full article metadata + Reddit source info
- `reddit_articles.csv` - Simplified spreadsheet format

## Output Format

Each article includes:
```json
{
  "title": "Article headline",
  "url": "https://original-article-source.com",
  "source": {
    "type": "reddit",
    "subreddit": "r/suppressed_news",
    "reddit_url": "https://reddit.com/r/suppressed_news/...",
    "reddit_id": "abc123def",
    "posted_at": "2026-02-28T10:30:45.123456",
    "author": "username",
    "score": 456,
    "upvotes": 789,
    "downvotes": 333
  },
  "category": "American Underreported" | "Intl Underreported",
  "flair": "tag from subreddit (if any)",
  "num_comments": 42,
  "scraped_at": "2026-02-28T14:22:33.456789"
}
```

## Categorization Logic

The script categorizes posts as:
- **American Underreported**: Posts about US domestic news (Congress, states, cities, etc.)
- **Intl Underreported**: Posts about international/global news (Europe, Asia, Africa, etc.)
- **Other**: Posts that don't clearly fit either category (filtered out)

Priority order:
1. Post flair (most authoritative)
2. Title pattern matching (keywords like "American", "USA", "International", "Asia", etc.)
3. If both patterns match, counts which has more indicators

## Rate Limiting

Reddit's API has rate limits:
- **Free tier**: ~60 requests/minute (per IP)
- **Authenticated script**: ~3,600 requests/hour

The current script fetches 100-500 posts in one call, which takes ~30 seconds.

For production use with frequent scraping, consider:
- Caching recently scraped articles
- Using a database instead of JSON files
- Running on a schedule (e.g., every 6 hours)

## Troubleshooting

### "PRAW HTTP 401: Unauthorized"
- Check that credentials are correct
- Verify CLIENT_ID and CLIENT_SECRET are not swapped
- Regenerate credentials on reddit.com/prefs/apps

### "No articles found"
- Subreddit might be empty or posts might all be deleted
- Try increasing limit (e.g., `python reddit_scraper.py 500`)
- Check if categorization patterns are too strict

### "Connection timeout"
- Reddit API might be temporarily unavailable
- Try again in a few minutes
- Check internet connection

## Integration with News Impact App

To integrate scraped articles into the app:

1. **Run scraper periodically** (cron job or background task)
2. **Store in database** instead of JSON (optional enhancement)
3. **API endpoint** to fetch articles:
   - Create `/api/articles?source=reddit&category=american-underreported`
4. **Display in UI** with Reddit metadata badge

Example Node.js endpoint:
```javascript
app.get('/api/articles', (req, res) => {
  const { source, category } = req.query;
  const data = require('./reddit_articles.json');
  const filtered = data.filter(a => a.category.toLowerCase().includes(category || ''));
  res.json(filtered);
});
```

## API Documentation
- PRAW docs: https://praw.readthedocs.io/
- Reddit API docs: https://www.reddit.com/dev/api/
- OAuth documentation: https://github.com/reddit-archive/reddit/wiki/OAuth2
