import { API_BASE_URL } from '../config/api';
export type JarvisResponse = {reply:string; specialists:string[]; failed:number};
export async function askJarvis(task:string, token:string):Promise<JarvisResponse>{
  const url=API_BASE_URL+'/api/jarvis/consult';
  const resolved=new URL(url,window.location.href);
  if(resolved.protocol!=='https:' && !['localhost','127.0.0.1','[::1]'].includes(resolved.hostname)) throw new Error('Use HTTPS or localhost for JARVIS');
  const res=await fetch(url,{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body:JSON.stringify({task}),signal:AbortSignal.timeout(90000)});
  const data=await res.json();
  if(!res.ok||typeof data.reply!=='string') throw new Error(data.error||'JARVIS unavailable');
  return data;
}
