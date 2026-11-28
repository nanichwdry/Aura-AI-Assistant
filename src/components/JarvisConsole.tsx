import React,{useEffect,useRef,useState} from 'react';
import { API_BASE_URL } from '../config/api';
type Props={token:string;onWake:()=>void;idle:boolean;agents:string[]};
export default function JarvisConsole({token,onWake,idle,agents}:Props){
 const [wake,setWake]=useState(false),[notice,setNotice]=useState(''),[task,setTask]=useState(''),[at,setAt]=useState(''),[jobs,setJobs]=useState<any[]>([]),[entities,setEntities]=useState<string[]>([]),[entity,setEntity]=useState(''),[question,setQuestion]=useState('Explain what is on this screen'),[busy,setBusy]=useState(false),[preview,setPreview]=useState('');
 const wakeCallback=useRef(onWake);wakeCallback.current=onWake;
 useEffect(()=>{
  if(!wake||!idle)return;
  const Recognition=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition;
  if(!Recognition){setNotice('Wake phrase unavailable in this browser');setWake(false);return;}
  const recognizer=new Recognition();let stopped=false;recognizer.continuous=true;recognizer.lang='en-US';
  recognizer.onresult=(event:any)=>{for(let i=event.resultIndex;i<event.results.length;i++){if(/\bhey\s+aura\b/i.test(event.results[i][0].transcript)){stopped=true;recognizer.stop();setWake(false);wakeCallback.current();break;}}};
  recognizer.onerror=()=>{stopped=true;setWake(false);setNotice('Wake listener stopped: check microphone permission');};
  recognizer.onend=()=>{if(!stopped){try{recognizer.start();}catch{setWake(false);}}};
  try{recognizer.start();}catch{setWake(false);}
  return()=>{stopped=true;recognizer.abort();};
 },[wake,idle]);
 async function api(path:string,body?:any){
  const url=API_BASE_URL+'/api/jarvis/'+path, resolved=new URL(url,window.location.href);
  if(resolved.protocol!=='https:'&&!['localhost','127.0.0.1','[::1]'].includes(resolved.hostname))throw Error('HTTPS or localhost required');
  const res=await fetch(url,{method:body===undefined?'GET':'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},...(body===undefined?{}:{body:JSON.stringify(body)}),signal:AbortSignal.timeout(90000)});
  const data=await res.json();if(!res.ok)throw Error(data.error||'Request failed');return data;
 }
 async function run(fn:()=>Promise<void>){setBusy(true);setNotice('');try{await fn();}catch(e){setNotice(e instanceof Error?e.message:'Request failed');}finally{setBusy(false);}}
 async function capture(){
  const stream=await navigator.mediaDevices.getDisplayMedia({video:true,audio:false});
  try{const video=document.createElement('video');video.srcObject=stream;video.muted=true;await video.play();const canvas=document.createElement('canvas');canvas.width=Math.min(960,video.videoWidth);canvas.height=Math.max(1,Math.round(video.videoHeight*canvas.width/video.videoWidth));canvas.getContext('2d')!.drawImage(video,0,0,canvas.width,canvas.height);let data=canvas.toDataURL('image/jpeg',0.5);while(data.length>85000&&canvas.width>240){const copy=document.createElement('canvas');copy.width=Math.round(canvas.width*.75);copy.height=Math.round(canvas.height*.75);copy.getContext('2d')!.drawImage(canvas,0,0,copy.width,copy.height);canvas.width=copy.width;canvas.height=copy.height;canvas.getContext('2d')!.drawImage(copy,0,0);data=canvas.toDataURL('image/jpeg',.45);}if(data.length>85000)throw Error('Screenshot too large');setPreview(data);setNotice('Review screenshot before sending to the AI provider.');}finally{stream.getTracks().forEach(t=>t.stop());}
 }
 useEffect(()=>{setJobs([]);setEntities([]);setPreview('');},[token]);
 return <details className="jarvis-console"><summary><span className="jarvis-orb" aria-hidden="true"/> JARVIS command center · 35 specialists</summary><div className="jarvis-grid">
 <section><h3>Voice activation</h3><button disabled={!idle} onClick={()=>setWake(!wake)}>{wake?'Stop wake listener':'Enable Hey Aura'}</button><small>Opt-in browser speech recognition; may use browser cloud services. Stops when voice session begins.</small></section>
 <section><h3>Screen intelligence</h3><button disabled={busy||!token} onClick={()=>run(capture)}>Select screen / window</button>{preview&&<><img src={preview} alt="Screenshot preview"/><input value={question} onChange={e=>setQuestion(e.target.value)} aria-label="Screen question"/><button disabled={busy} onClick={()=>run(async()=>{const result=await api('vision',{image:preview,question});setNotice(result.reply);setPreview('');})}>Send screenshot for analysis</button><button onClick={()=>setPreview('')}>Discard</button></>}</section>
 <section><h3>Scheduled advisory tasks</h3><input value={task} onChange={e=>setTask(e.target.value)} placeholder="Task to research or plan" aria-label="Scheduled task"/><input type="datetime-local" value={at} onChange={e=>setAt(e.target.value)} aria-label="Run time"/><button disabled={!token||busy||!task||!at} onClick={()=>run(async()=>{await api('jobs',{task,at:new Date(at).toISOString()});setJobs((await api('jobs')).jobs);setTask('');})}>Schedule</button><button disabled={!token||busy} onClick={()=>run(async()=>setJobs((await api('jobs')).jobs))}>Refresh results</button>{jobs.map(j=><div key={j.id}><strong>{j.status}</strong> {j.task} <small>{new Date(j.at).toLocaleString()}</small>{j.result&&<p>{j.result}</p>}{j.status==='pending'&&<button disabled={busy} onClick={()=>run(async()=>{await api('jobs/cancel',{id:j.id});setJobs((await api('jobs')).jobs);})}>Cancel</button>}</div>)}</section>
 <section><h3>Smart home</h3><button disabled={!token||busy} onClick={()=>run(async()=>{setEntities((await api('home')).entities);setEntity('');})}>Load allowed devices</button><select aria-label="Smart home device" value={entity} onChange={e=>setEntity(e.target.value)}><option value="">Choose device</option>{entities.map(x=><option key={x}>{x}</option>)}</select>{['state','turn_on','turn_off'].map(action=><button key={action} disabled={!token||busy||!entity} onClick={()=>{if(action!=='state'&&!window.confirm(action+' '+entity+'?'))return;run(async()=>setNotice(JSON.stringify(await api('home',{entity,action,confirmed:true}))));}}>{action.replace('_',' ')}</button>)}</section>
 </div><p aria-live="polite">{busy?'Working…':notice}</p><small>Last consulted: {agents.join(', ')||'None'}</small></details>;
}
