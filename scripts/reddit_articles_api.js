#!/usr/bin/env node
/**
 * Redis Articles API Server
 * Serves scraped articles from reddit_articles.json with filtering/sorting
 * Can be run standalone or integrated into Express app
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ARTICLES_FILE = path.join(__dirname, 'reddit_articles.json');

class RedditArticlesStore {
  constructor(filePath = ARTICLES_FILE) {
    this.filePath = filePath;
    this.articles = [];
    this.lastLoaded = null;
    this.loadArticles();
  }

  loadArticles() {
    try {
      if (fs.existsSync(this.filePath)) {
        const data = fs.readFileSync(this.filePath, 'utf-8');
        this.articles = JSON.parse(data);
        this.lastLoaded = new Date();
        console.log(`✓ Loaded ${this.articles.length} articles from ${this.filePath}`);
      } else {
        console.warn(`⚠ Articles file not found: ${this.filePath}`);
        this.articles = [];
      }
    } catch (err) {
      console.error(`✗ Error loading articles: ${err.message}`);
      this.articles = [];
    }
  }

  reloadIfChanged() {
    try {
      const stat = fs.statSync(this.filePath);
      const mtime = new Date(stat.mtimeMs);
      if (mtime > this.lastLoaded) {
        console.log('Reloading articles (file changed)...');
        this.loadArticles();
      }
    } catch (err) {
      console.warn(`Could not check file change: ${err.message}`);
    }
  }

  getArticles(filters = {}) {
    this.reloadIfChanged();

    let result = [...this.articles];

    // Filter by category
    if (filters.category) {
      result = result.filter(a =>
        a.category.toLowerCase().includes(filters.category.toLowerCase())
      );
    }

    // Filter by search term
    if (filters.search) {
      const term = filters.search.toLowerCase();
      result = result.filter(a =>
        a.title.toLowerCase().includes(term) ||
        a.flair.toLowerCase().includes(term)
      );
    }

    // Filter by minimum score
    if (filters.minScore) {
      const minScore = parseInt(filters.minScore, 10);
      result = result.filter(a => a.source.score >= minScore);
    }

    // Sort by date (newest first)
    if (filters.sort === 'recent') {
      result.sort((a, b) =>
        new Date(b.source.posted_at) - new Date(a.source.posted_at)
      );
    }

    // Sort by score (trending)
    if (filters.sort === 'trending') {
      result.sort((a, b) => b.source.score - a.source.score);
    }

    // Sort by comments
    if (filters.sort === 'discussed') {
      result.sort((a, b) => b.num_comments - a.num_comments);
    }

    // Pagination
    const page = parseInt(filters.page || 1, 10);
    const limit = parseInt(filters.limit || 20, 10);
    const start = (page - 1) * limit;

    return {
      articles: result.slice(start, start + limit),
      total: result.length,
      page,
      limit,
      pages: Math.ceil(result.length / limit),
    };
  }

  getStats() {
    this.reloadIfChanged();
    const byCategory = {};
    const byAuthor = {};

    for (const article of this.articles) {
      // Count by category
      byCategory[article.category] = (byCategory[article.category] || 0) + 1;

      // Top authors
      const author = article.source.author;
      if (!byAuthor[author]) {
        byAuthor[author] = 0;
      }
      byAuthor[author]++;
    }

    const topAuthors = Object.entries(byAuthor)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10);

    return {
      total: this.articles.length,
      byCategory,
      topAuthors,
      lastUpdated: this.lastLoaded,
    };
  }
}

// Express middleware factory
export function createRedditArticlesRouter(store = new RedditArticlesStore()) {
  return {
    getArticles: (req, res) => {
      try {
        const result = store.getArticles(req.query);
        res.json(result);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    },

    getStats: (req, res) => {
      try {
        const stats = store.getStats();
        res.json(stats);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    },

    getArticle: (req, res) => {
      try {
        const { id } = req.params;
        store.reloadIfChanged();
        const article = store.articles.find(a => a.source.reddit_id === id);

        if (!article) {
          return res.status(404).json({ error: 'Article not found' });
        }

        res.json(article);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    },

    getByCategory: (req, res) => {
      try {
        const { category } = req.params;
        const result = store.getArticles({ ...req.query, category });
        res.json(result);
      } catch (err) {
        res.status(500).json({ error: err.message });
      }
    },
  };
}

// Standalone server (if run directly)
if (import.meta.url === `file://${process.argv[1]}`) {
  const store = new RedditArticlesStore();
  const handlers = createRedditArticlesRouter(store);

  // Simple HTTP server (no Express dependency)
  import('http').then(({ createServer }) => {
    const server = createServer((req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');

      if (req.method === 'OPTIONS') {
        res.writeHead(200);
        res.end();
        return;
      }

      const url = new URL(req.url, `http://${req.headers.host}`);
      const pathname = url.pathname;

      try {
        if (pathname === '/articles' || pathname === '/articles/') {
          req.query = Object.fromEntries(url.searchParams);
          handlers.getArticles(req, res);
        } else if (pathname === '/stats' || pathname === '/stats/') {
          handlers.getStats(req, res);
        } else if (pathname.match(/^\/articles\/[a-z0-9]+$/)) {
          req.params = { id: pathname.split('/')[2] };
          handlers.getArticle(req, res);
        } else if (pathname.match(/^\/categories\/[^/]+$/)) {
          const category = pathname.split('/')[2];
          req.query = Object.fromEntries(url.searchParams);
          req.params = { category };
          handlers.getByCategory(req, res);
        } else {
          res.writeHead(404);
          res.end(JSON.stringify({ error: 'Not found' }));
        }
      } catch (err) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: err.message }));
      }
    });

    const PORT = process.env.PORT || 3001;
    server.listen(PORT, () => {
      console.log(`\n✓ Reddit Articles API server running on http://localhost:${PORT}`);
      console.log(`\nEndpoints:`);
      console.log(`  GET /articles - List all articles (with filters)`);
      console.log(`  GET /articles?category=American - Filter by category`);
      console.log(`  GET /articles?sort=trending - Sort by trending`);
      console.log(`  GET /articles?page=2&limit=10 - Pagination`);
      console.log(`  GET /stats - Overall statistics`);
      console.log(`  GET /categories/American%20Underreported - Category-specific`);
      console.log(`  GET /articles/abc123 - Get single article\n`);
    });
  });
}

export { RedditArticlesStore };
