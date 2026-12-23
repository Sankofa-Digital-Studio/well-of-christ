/* global process, Buffer */
import {timingSafeEqual} from 'node:crypto';
const env=()=>process.env;
const headers=(res)=>{res.setHeader('Cache-Control','private, no-store');res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('Referrer-Policy','no-referrer');};
const reply=(res,status,body)=>res.status(status).json(body);
const err=(status,message)=>Object.assign(new Error(message),{status});
const emailOf=x=>String(x||'').trim().toLowerCase();
const validEmail=x=>x.length<=254&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x);
const keys=()=>({url:env().WOC_SUPABASE_URL,key:env().WOC_SUPABASE_KEY,service:env().WOC_SUPABASE_SERVICE_KEY});
const cookie=(req)=>String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('woc_session='))?.slice(12)||'';
const setCookie=(res,value,age)=>res.setHeader('Set-Cookie','woc_session='+value+'; Path=/api/woc-leadership; Secure; HttpOnly; SameSite=Strict; Max-Age='+age);
async function db(path,{token,service=false,method='GET',body,prefer}={}){
 const k=keys(),key=service?k.service:k.key;if(!k.url||!key)throw err(503,'Private dashboard is not configured yet.');
 const r=await fetch(k.url+path,{method,headers:{apikey:key,Authorization:'Bearer '+(token||key),'Content-Type':'application/json',...(prefer?{Prefer:prefer}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
 if(!r.ok)throw err(r.status===401?401:r.status===403?403:502,'Private service rejected the request.');
 const t=await r.text();return t?JSON.parse(t):null;
}
async function session(req){
 const token=cookie(req);if(!token)throw err(401,'Sign in with your approved leadership account.');
 const u=await db('/auth/v1/user',{token});
 if(!u.email_confirmed_at)throw err(403,'Your email must be verified.');
 const list=await db('/rest/v1/woc_access?select=email,role&email=eq.'+encodeURIComponent(emailOf(u.email)),{token});
 if(!list?.length)throw err(403,'This account is not approved for leadership access.');
 return {token,email:emailOf(u.email),role:list[0].role};
}
export function summarize(rows){
 const s={records:rows.length,people:0,atLeast:false,meet:0,whatsapp:0,confirmed:0,maybe:0,no:0,wifi:0,mobile:0,help:0};
 for(const r of rows){const a=r.attendance.toLowerCase(),p=r.platform.toLowerCase(),n=r.connection.toLowerCase();if(a==='yes'){s.confirmed++;s.people+=Math.max(1,Number.parseInt(r.people,10)||1);if(/more|\+/.test(r.people))s.atLeast=true;}else if(a==='no')s.no++;else s.maybe++;if(p.includes('google meet'))s.meet++;else if(p.includes('whatsapp'))s.whatsapp++;if(/wi-fi|wifi/.test(n))s.wifi++;else if(n.includes('mobile'))s.mobile++;if(r.assistance.toLowerCase()==='yes')s.help++;}
 return s;
}
export function validateRows(rows){if(!Array.isArray(rows)||rows.length>1000)throw err(400,'Invalid batch.');const ids=new Set();return rows.map(row=>{const out={};for(const k of ['id','name','email','mobile','attendance','platform','people','connection','assistance']){if(typeof row[k]!=='string'||row[k].length>500)throw err(400,'Invalid field.');out[k]=row[k];}if(!out.id||ids.has(out.id))throw err(400,'Missing or duplicate response key.');ids.add(out.id);return out;});}
function checkSecret(given,expected){if(!given||!expected)return false;const a=Buffer.from(given),b=Buffer.from(expected);return a.length===b.length&&timingSafeEqual(a,b);}
function links(role){const allowed={meet:'https://meet.google.com/',whatsapp:'https://call.whatsapp.com/',form:'https://docs.google.com/forms/',sheet:'https://docs.google.com/spreadsheets/',csv:'https://docs.google.com/spreadsheets/'};return Object.fromEntries(Object.entries(allowed).filter(([k])=>role==='owner'||!['sheet','csv'].includes(k)).map(([k,p])=>[k,env()['WOC_LINK_'+k.toUpperCase()]?.startsWith(p)?env()['WOC_LINK_'+k.toUpperCase()]:'']));}
export default async function handler(req,res){
 headers(res);if(req.method!=='POST')return reply(res,405,{ok:false,message:'POST required.'});
 const route=String(req.query?.route||'');const b=req.body||{};
 try{
  if(route==='sync'){
   if(!checkSecret(String(req.headers.authorization||'').replace(/^Bearer /,''),env().WOC_SYNC_SECRET))throw err(401,'Sync denied.');
   const rows=validateRows(b.rows);await db('/rest/v1/rpc/woc_replace_snapshot',{service:true,method:'POST',body:{incoming:rows}});return reply(res,200,{ok:true,count:rows.length});
  }
  const origin=req.headers.origin,host=req.headers.host;if(origin!=='https://'+host)throw err(403,'Origin denied.');
  if(route==='logout'){setCookie(res,'',0);return reply(res,200,{ok:true});}
  if(route==='login'){
   const email=emailOf(b.email);if(!validEmail(email)||typeof b.password!=='string'||b.password.length>256)throw err(400,'Invalid sign-in.');
   const result=await db('/auth/v1/token?grant_type=password',{method:'POST',body:{email,password:b.password}});if(!result?.access_token)throw err(401,'Sign-in failed.');
   const u=result.user;if(!u?.email_confirmed_at)throw err(403,'Your email must be verified.');
   const list=await db('/rest/v1/woc_access?select=email&email=eq.'+encodeURIComponent(email),{token:result.access_token});if(!list?.length)throw err(403,'This account is not approved.');
   setCookie(res,result.access_token,Math.min(3600,result.expires_in||3600));return reply(res,200,{ok:true});
  }
  const {token,role}=await session(req);
  if(route==='session')return reply(res,200,{ok:true,role,links:links(role)});
  if(route==='summary'||route==='members'){
   const fields=route==='members'?'name,email,mobile,attendance,platform,assistance':'attendance,platform,people,connection,assistance';
   const snapshot=await db('/rest/v1/woc_sync_state?select=as_of&id=eq.1',{token});if(!snapshot?.length)throw err(503,'No verified RSVP sync yet.');
   const rows=await db('/rest/v1/woc_responses?select='+fields+'&limit=1000',{token});
   if(route==='members')return reply(res,200,{ok:true,members:rows});
   return reply(res,200,{ok:true,summary:summarize(rows),asOf:snapshot[0].as_of});
  }
  if(role!=='owner')throw err(403,'Owner access required.');
  if(route==='access')return reply(res,200,{ok:true,users:await db('/rest/v1/woc_access?select=email,role&order=email',{token})});
  const email=emailOf(b.email);if(!validEmail(email))throw err(400,'Enter a valid email.');
  if(route==='grant'){await db('/rest/v1/woc_access',{token,method:'POST',body:{email,role:'leader'}});return reply(res,200,{ok:true});}
  if(route==='revoke'){await db('/rest/v1/woc_access?email=eq.'+encodeURIComponent(email)+'&role=eq.leader',{token,method:'DELETE'});return reply(res,200,{ok:true});}
  throw err(404,'Not found.');
 }catch(e){return reply(res,e.status||503,{ok:false,message:e.status?e.message:'Private service unavailable.'});}
}
