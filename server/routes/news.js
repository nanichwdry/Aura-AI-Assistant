import express from 'express';
import { news_fetch } from '../tools/news_fetch.js';

const router = express.Router();

router.post('/fetch', async (req, res) => {
  const result = await news_fetch(req.body || {});
  if (!result.success) return res.status(502).json({ ok: false, error: { message: result.error } });
  res.json({ ok: true, articles: result.data.articles });
});

export default router;
