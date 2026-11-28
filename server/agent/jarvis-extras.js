import { randomUUID } from 'node:crypto';
export function validateSchedule(task, at, now=Date.now()){
 if(typeof task!=='string'||!task.trim()||task.length>4000) throw Error('Invalid task');
 if(typeof at!=='string'||!Number.isFinite(Date.parse(at))||Date.parse(at)<now+1000||Date.parse(at)>now+30*86400000) throw Error('Choose a time within the next 30 days');
 return {id:randomUUID(),task:task.trim(),at:new Date(at).toISOString()};
}
export function createScheduler(db, run){
 db.exec("CREATE TABLE IF NOT EXISTS jarvis_jobs (id TEXT PRIMARY KEY, task TEXT NOT NULL, at TEXT NOT NULL, status TEXT NOT NULL, result TEXT)");
 db.prepare("UPDATE jarvis_jobs SET status='failed',result='Interrupted by server restart' WHERE status='running'").run();
 let busy=false;
 const tick=async()=>{
  if(busy)return;busy=true;
  try{
   const job=db.prepare("SELECT * FROM jarvis_jobs WHERE status='pending' AND at<=? ORDER BY at LIMIT 1").get(new Date().toISOString());
   if(!job)return;
   db.prepare("UPDATE jarvis_jobs SET status='running' WHERE id=?").run(job.id);
   try{const result=await run(job.task);db.prepare("UPDATE jarvis_jobs SET status='done',result=? WHERE id=?").run(result.reply,job.id);}
   catch{db.prepare("UPDATE jarvis_jobs SET status='failed',result='Consultation failed' WHERE id=?").run(job.id);}
  }finally{busy=false;}
 };
 const timer=setInterval(()=>tick().catch(()=>{}),15000);timer.unref?.();
 return {
  add(task,at){const j=validateSchedule(task,at);if(db.prepare("SELECT COUNT(*) AS n FROM jarvis_jobs WHERE status IN ('pending','running')").get().n>=10)throw Error('Pending job limit reached');db.prepare("INSERT INTO jarvis_jobs(id,task,at,status) VALUES(?,?,?,'pending')").run(j.id,j.task,j.at);return j;},
  list(){return db.prepare("SELECT * FROM jarvis_jobs ORDER BY at DESC LIMIT 30").all();},
  cancel(id){return db.prepare("UPDATE jarvis_jobs SET status='cancelled' WHERE id=? AND status='pending'").run(id).changes===1;},
  stop(){clearInterval(timer);}
 };
}
export function allowedHomeEntity(id,raw=process.env.AURA_HOME_ENTITIES||''){
 return typeof id==='string' && /^(light|switch|fan)\.[a-z0-9_]+$/.test(id) && raw.split(',').map(x=>x.trim()).includes(id);
}
export async function homeRequest(entity,action,fetcher=fetch){
 if(!allowedHomeEntity(entity)||!['state','turn_on','turn_off'].includes(action))throw Error('Device or action not allowed');
 const base=new URL(process.env.AURA_HOME_URL||'');
 if(!['https:','http:'].includes(base.protocol)||base.username||base.password||base.search||base.hash)throw Error('Invalid Home Assistant URL');
 const token=process.env.AURA_HOME_TOKEN;if(!token)throw Error('Home Assistant not configured');
 const domain=entity.split('.')[0];
 const url=new URL(action==='state'?'/api/states/'+entity:'/api/services/'+domain+'/'+action,base);
 const response=await fetcher(url,{method:action==='state'?'GET':'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(action==='state'?{}:{body:JSON.stringify({entity_id:entity})}),redirect:'error',signal:AbortSignal.timeout(8000)});
 if(!response.ok)throw Error('Home Assistant request failed');
 if(action==='state'){const data=await response.json();return {entity,state:data.state};}
 return {entity,requested:action};
}
