import Parser from 'rss-parser';

const parser = new Parser({ timeout: 10000, customFields: { item: ['source'] } });

export async function news_fetch(input = {}) {
  try {
    const language = String(input.language || 'en').toLowerCase();
    const country = String(input.country || 'us').toUpperCase();
    if (!/^[a-z]{2,3}(?:-[a-z0-9]{2,8})*$/.test(language) || !/^[A-Z]{2}$/.test(country)) {
      throw new Error('Invalid language or country code');
    }
    const query = [input.query, input.category !== 'general' ? input.category : null].filter(Boolean).join(' ');
    const params = new URLSearchParams({ hl: language, gl: country, ceid: country + ':' + language });
    if (query) params.set('q', query);
    const feed = await parser.parseURL('https://news.google.com/rss' + (query ? '/search' : '') + '?' + params);
    const seen = new Set();
    const articles = (feed.items || []).filter(item => {
      const key = (item.title || '').trim().toLowerCase();
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    }).sort((a,b) => (Date.parse(b.isoDate || b.pubDate) || 0) - (Date.parse(a.isoDate || a.pubDate) || 0)).slice(0, 10).map(item => ({
      title: item.title,
      description: item.contentSnippet || '',
      url: item.link || '',
      publishedAt: item.isoDate || item.pubDate || null,
      source: { name: typeof item.source === 'string' ? item.source : item.source?._ || 'Google News' }
    }));
    return { success: true, data: { articles, count: articles.length, language, country: country.toLowerCase() } };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export const news_fetch_schema = {
  name: 'news_fetch',
  description: 'Fetch recent headlines using the requested language and country; feed coverage varies by locale.',
  parameters: {
    type: 'object',
    properties: {
      country: { type: 'string', description: 'ISO country code' },
      language: { type: 'string', description: 'Requested language code' },
      query: { type: 'string', description: 'Optional search query' },
      category: { type: 'string', description: 'Optional news category' }
    }
  }
};
