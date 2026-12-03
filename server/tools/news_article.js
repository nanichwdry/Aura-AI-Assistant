import { googleResearch } from './google_research.js';
import { search } from '../services/searchService.js';

// Only a configured, trusted content provider may supply licensed full text.
// Never fetch arbitrary client-supplied URLs on the backend.
export async function newsArticle(input = {}, deps = { search, fetch: globalThis.fetch }) {
  const title = String(input.title || '').trim().slice(0, 300);
  if (!title) throw new Error('Article title required');
  const url = String(input.url || '').slice(0, 2048);
  const description = String(input.description || '').slice(0, 2000);
  if (process.env.NEWS_ARTICLE_PROVIDER_URL && url) {
    try {
      const endpoint = new URL(process.env.NEWS_ARTICLE_PROVIDER_URL);
      if (endpoint.protocol !== 'https:') throw new Error('HTTPS provider required');
      const response = await deps.fetch(endpoint, {
        method: 'POST', redirect: 'error', signal: AbortSignal.timeout(10000),
        headers: { 'Content-Type': 'application/json', ...(process.env.NEWS_ARTICLE_PROVIDER_KEY ? { Authorization: 'Bearer ' + process.env.NEWS_ARTICLE_PROVIDER_KEY } : {}) },
        body: JSON.stringify({ url, title })
      });
      if (response.ok) {
        const data = await response.json();
        if (data.licensed === true && typeof data.text === 'string' && data.text.trim()) {
          return { title, url, mode: 'licensed', text: data.text.slice(0, 30000), truncated: data.text.length > 30000 };
        }
      }
    } catch { /* fall back to attributed evidence */ }
  }
  if (process.env.GEMINI_API_KEY) {
    try {
      const research = await googleResearch({ query: 'Explain this news story in detail, with timeline and confirmed facts: ' + title, language: input.language, urls: url ? [url] : [] });
      return { title, url, description, mode: 'summary', ...research };
    } catch { /* fall back to existing search provider */ }
  }
  const evidence = await deps.search(title, 5).catch(() => []);
  return { title, url, description, mode: 'summary', evidence: evidence.map(item => ({
    title: String(item.title || '').slice(0, 300), url: String(item.url || '').slice(0, 2048), snippet: String(item.snippet || '').slice(0, 1500)
  })) };
}
