import { createHash, timingSafeEqual } from 'node:crypto';
import { runJarvis } from '../agent/jarvis.js';
import { specialistCatalog } from '../agent/specialists.js';
const digest = value => createHash('sha256').update(value).digest();
export function mountJarvis(app, client) {
  let active = 0, calls = [];
  function authorize(req,res,next) {
    const secret = process.env.AURA_JARVIS_TOKEN || '';
    const supplied = req.headers.authorization || '';
    if (secret.length < 32) return res.status(503).json({error:'JARVIS owner token not configured'});
    if (!timingSafeEqual(digest(supplied),digest('Bearer '+secret))) return res.status(401).json({error:'Invalid owner token'});
    next();
  }
  app.get('/api/jarvis/catalog',authorize,(_req,res)=>res.json({specialists:specialistCatalog}));
  app.post('/api/jarvis/consult',authorize,async(req,res)=>{
    const task=req.body?.task;
    if(typeof task!=='string'||!task.trim()||task.length>12000) return res.status(400).json({error:'Task must contain 1–12000 characters'});
    const now=Date.now(); calls=calls.filter(t=>now-t<60000);
    if(active>=2||calls.length>=6) return res.status(429).json({error:'Consultation limit reached'});
    calls.push(now); active++;
    try { res.json(await runJarvis(task,client)); }
    catch { res.status(502).json({error:'Specialist consultation failed'}); }
    finally { active--; }
  });
}
