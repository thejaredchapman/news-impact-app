#!/usr/bin/env python3
"""
Reddit Scraper for r/suppressed_news
Extracts articles from American Underreported and Intl Underreported categories
Requires PRAW (Reddit API wrapper) and environment variables for Reddit credentials
"""

import praw
import json
import os
from datetime import datetime
from typing import List, Dict
import re

def get_reddit_instance():
    """Initialize Reddit API connection using credentials from environment variables"""
    return praw.Reddit(
        client_id=os.getenv('REDDIT_CLIENT_ID'),
        client_secret=os.getenv('REDDIT_CLIENT_SECRET'),
        user_agent=os.getenv('REDDIT_USER_AGENT', 'NewsImpactApp/1.0'),
    )

def categorize_post(post_title: str, post_flair: str = '') -> str:
    """
    Categorize a post as 'American Underreported', 'Intl Underreported', or 'other'
    Checks both title and flair for category markers
    """
    combined_text = (post_title + ' ' + post_flair).lower()

    # Check for international/global indicators
    intl_patterns = [
        r'\bintl\b', r'\binternational\b', r'\bglobal\b', r'\bworld\b',
        r'\beuropean\b', r'\bafrican\b', r'\basian\b', r'\basia\b',
        r'\bamerican\b.*underreport', r'\bu\.s\.|usa|america'
    ]

    # Check for US-specific indicators
    us_patterns = [
        r'\bamerican\b', r'\bu\.s\.|usa|united states', r'\bamerican underreport',
        r'\bstate(s)?\b', r'\bcity\b', r'\bcongress\b', r'\bsenate\b',
    ]

    # Check flair first as it's more authoritative
    flair_lower = post_flair.lower()
    if 'intl' in flair_lower or 'international' in flair_lower:
        return 'Intl Underreported'
    if 'american' in flair_lower or 'usa' in flair_lower:
        return 'American Underreported'

    # Then check title patterns
    intl_match = any(re.search(pattern, combined_text) for pattern in intl_patterns)
    us_match = any(re.search(pattern, combined_text) for pattern in us_patterns)

    # Prefer international if both match (e.g. "US and European trade")
    if intl_match and us_match:
        # Count matches to decide
        intl_count = sum(1 for pattern in intl_patterns if re.search(pattern, combined_text))
        us_count = sum(1 for pattern in us_patterns if re.search(pattern, combined_text))
        return 'Intl Underreported' if intl_count > us_count else 'American Underreported'

    if intl_match:
        return 'Intl Underreported'
    if us_match:
        return 'American Underreported'

    return 'other'

def extract_article_url(post) -> str:
    """Extract article URL from Reddit post"""
    if post.url and not post.url.startswith('https://www.reddit.com'):
        return post.url
    if post.selftext and ('http' in post.selftext):
        # Extract first URL from self text
        urls = re.findall(r'https?://\S+', post.selftext)
        return urls[0] if urls else ''
    return ''

def scrape_suppressed_news(limit: int = 100) -> List[Dict]:
    """
    Scrape r/suppressed_news subreddit
    Returns list of articles filtered to American/Intl Underreported categories
    """
    reddit = get_reddit_instance()
    subreddit = reddit.subreddit('suppressed_news')

    articles = []

    print(f"Scraping r/suppressed_news (limit: {limit})...")

    for post in subreddit.new(limit=limit):
        # Skip pinned/sticky posts
        if post.pinned:
            continue

        # Skip deleted/removed
        if post.selftext == '[deleted]' or post.selftext == '[removed]':
            continue

        category = categorize_post(post.title, post.link_flair_text or '')

        # Only keep American or International Underreported
        if category == 'other':
            continue

        article_url = extract_article_url(post)

        # Skip if we can't find an article URL
        if not article_url or article_url.startswith('https://www.reddit.com'):
            continue

        article = {
            'title': post.title,
            'url': article_url,
            'source': {
                'type': 'reddit',
                'subreddit': 'r/suppressed_news',
                'reddit_url': post.url,
                'reddit_id': post.id,
                'posted_at': datetime.fromtimestamp(post.created_utc).isoformat(),
                'author': str(post.author) if post.author else 'deleted',
                'score': post.score,
                'upvotes': post.ups,
                'downvotes': post.downs,
            },
            'category': category,
            'flair': post.link_flair_text or '',
            'num_comments': post.num_comments,
            'scraped_at': datetime.now().isoformat(),
        }

        articles.append(article)
        print(f"✓ [{category}] {post.title[:60]}...")

    return articles

def save_to_json(articles: List[Dict], filename: str = 'reddit_articles.json'):
    """Save scraped articles to JSON file"""
    with open(filename, 'w', encoding='utf-8') as f:
        json.dump(articles, f, indent=2, ensure_ascii=False)
    print(f"\n✓ Saved {len(articles)} articles to {filename}")

def save_to_csv(articles: List[Dict], filename: str = 'reddit_articles.csv'):
    """Save scraped articles to CSV file"""
    import csv

    if not articles:
        print("No articles to save")
        return

    with open(filename, 'w', newline='', encoding='utf-8') as f:
        writer = csv.DictWriter(f, fieldnames=[
            'category', 'title', 'url', 'flair', 'reddit_url',
            'posted_at', 'author', 'score', 'num_comments'
        ])
        writer.writeheader()

        for article in articles:
            writer.writerow({
                'category': article['category'],
                'title': article['title'],
                'url': article['url'],
                'flair': article['flair'],
                'reddit_url': article['source']['reddit_url'],
                'posted_at': article['source']['posted_at'],
                'author': article['source']['author'],
                'score': article['source']['score'],
                'num_comments': article['num_comments'],
            })

    print(f"✓ Saved {len(articles)} articles to {filename}")

def filter_articles(articles: List[Dict], category: str = None) -> List[Dict]:
    """Filter articles by category (American Underreported, Intl Underreported, or None for all)"""
    if category is None:
        return articles
    return [a for a in articles if a['category'] == category]

if __name__ == '__main__':
    import sys

    # CLI interface
    limit = int(sys.argv[1]) if len(sys.argv) > 1 else 100
    output_format = sys.argv[2] if len(sys.argv) > 2 else 'json'  # json or csv

    print("=" * 70)
    print("Reddit r/suppressed_news Scraper")
    print("=" * 70)
    print()

    articles = scrape_suppressed_news(limit=limit)

    print()
    print(f"Results: {len(articles)} articles found")
    american = filter_articles(articles, 'American Underreported')
    intl = filter_articles(articles, 'Intl Underreported')
    print(f"  • American Underreported: {len(american)}")
    print(f"  • Intl Underreported: {len(intl)}")
    print()

    if output_format == 'csv':
        save_to_csv(articles, 'reddit_articles.csv')
    else:
        save_to_json(articles, 'reddit_articles.json')

    print()
    print("Done!")
