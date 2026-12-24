import {useEffect,useRef,useState} from 'react'
import {ArrowRight, BookOpen, Bookmark, Check, ChevronLeft, ChevronRight, CircleHelp, Download, List, Network, Pause, Play, Search, X, WifiOff} from 'lucide-react'
import data from './kingsmen/study-data.json'
import './atlas.css'

import Cosmos from './Cosmos.jsx'
import {questions} from './questions.js'
const weeks=data.themes
const names=['Darkness to Light','Righteousness','God’s Purpose','Chosen Nation','Servanthood','Courage & Faith','Intercession','Finding Rest in God','Solitary Prayer','My Own Garden','A Change of Heart','Peace Over Anxiety','Moving Forward','Focus on God','Love Your Neighbour','Obedience','Agreement','Mercy & Love','Entitlement','God’s Glory','The Lamb of God','Belief','Seeking the Kingdom']
const index=id=>weeks.findIndex(t=>t.id===id)
const links=data.edges.map(e=>({...e,a:index(e.source),b:index(e.target),kind:e.sharedVerses.length?1:e.sharedMotifs.length?2:3}))
const filters=['All links','Shared verse','Shared motif','Same book']
const date=i=>new Date(weeks[i].start+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const num=i=>String(i+1).padStart(2,'0')
function get(key,fallback){try{return JSON.parse(localStorage.getItem('woc-map-'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('woc-map-'+key,JSON.stringify(value));return true}catch{return false}}
let promptEvent
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
export default function Atlas(){
 const [current,setCurrent]=useState(-1)
 const [last,setLast]=useState(()=>index(get('selected','')))
 const [update,setUpdate]=useState(false)
 const [installed,setInstalled]=useState(()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)
 const [until,setUntil]=useState(22),[playing,setPlaying]=useState(false),[filter,setFilter]=useState(0)
 const [view,setView]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D'),[query,setQuery]=useState(''),[modal,setModal]=useState('')
 const [saved,setSaved]=useState(()=>Array.isArray(get('saved',[]))?get('saved',[]):[]),[only,setOnly]=useState(false)
 const [offline,setOffline]=useState(!navigator.onLine),[ready,setReady]=useState(null)
 const dialog=useRef(null)
 const t=weeks[current]
 const marked=t&&saved.includes(t.id)
 const edges=links.filter(e=>Math.max(e.a,e.b)<=until&&(!filter||[e.sharedVerses,e.sharedMotifs,e.sharedBooks][filter-1].length))
 const related=edges.filter(e=>[e.a,e.b].includes(current)).sort((a,b)=>a.kind-b.kind)
 useEffect(()=>{
   const update=()=>setOffline(!navigator.onLine)
   window.addEventListener('online',update);window.addEventListener('offline',update)
   const sw=navigator.serviceWorker
   let live=true,registration,installing
   function followInstall(){
     installing?.removeEventListener('statechange',onState)
     installing=registration.installing
     installing?.addEventListener('statechange',onState)
   }
   function onState(){
     if(installing?.state==='installed' && sw.controller)setUpdate(true)
     if(installing?.state==='redundant')check()
   }
   async function check(){
     try{
       const reg=await sw?.getRegistration()
       if(!live)return
       if(reg && registration!==reg){
         registration?.removeEventListener('updatefound',followInstall)
         registration=reg
         registration.addEventListener('updatefound',followInstall)
         followInstall()
       }
       setUpdate(Boolean(reg?.waiting && sw.controller))
       if(!reg?.active){setReady(false);return}
       const channel=new MessageChannel()
       channel.port1.onmessage=e=>{if(live)setReady(e.data===true);channel.port1.close()}
       reg.active.postMessage('study-ready',[channel.port2])
     }catch{if(live)setReady(false)}
   }
   function added(){setInstalled(true)}
   if(sw)sw.ready.then(check).catch(()=>{if(live)setReady(false)})
   const timeout=setTimeout(()=>{if(live)setReady(value=>value??false)},10000)
   sw?.addEventListener('controllerchange',check)
   window.addEventListener('focus',check)
   window.addEventListener('appinstalled',added)
   const timer=setInterval(check,30000)
   return ()=>{live=false
     registration?.removeEventListener('updatefound',followInstall)
     installing?.removeEventListener('statechange',onState)
     clearInterval(timer);clearTimeout(timeout);sw?.removeEventListener('controllerchange',check);window.removeEventListener('focus',check);window.removeEventListener('appinstalled',added);window.removeEventListener('online',update);window.removeEventListener('offline',update)}
 },[])
 useEffect(()=>{if(modal)dialog.current.showModal()},[modal])
 useEffect(()=>{
   if(!playing)return
   const id=setTimeout(()=>{
     if(until>=22){setPlaying(false);return}
     setUntil(until+1);setCurrent(until+1)
     if(until===21)setPlaying(false)
   },5500)
   return ()=>clearTimeout(id)
 },[until,playing])
 function choose(i){
   setPlaying(false);setCurrent(i)
   if(i<0){setUntil(22);setFilter(0);setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D');return}
   setLast(i);save('selected',weeks[i].id);setUntil(Math.max(until,i))
 }
 function replay(){setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D');setFilter(0);jump(0);setPlaying(true)}
 function jump(i){setPlaying(false);setUntil(i);setCurrent(i)}
 function pin(){const next=marked?saved.filter(id=>id!==t.id):[...saved,t.id];if(save('saved',next))setSaved(next);else setModal('Storage unavailable')}
 const matches=weeks.map((w,i)=>({...w,i})).filter(w=>(!only||saved.includes(w.id))&&[w.title,w.mainScripture,...w.motifs,...w.books,...data.scriptures.filter(s=>s.themeId===w.id).map(s=>s.ref)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 return <div className="atlas">
 <header><a className="wc" href="#home"><svg width="40" height="42" viewBox="0 0 40 42" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 30V18a16 16 0 0 1 32 0v12M9 28V18a11 11 0 0 1 22 0v10M20 10v17M14 16h12"/><ellipse cx="20" cy="31" rx="16" ry="4"/><path d="M10 38q10 3 20 0"/></svg>Well of Christ</a>
 <nav><a href="#home">Reading Room</a><a href="#kingsmen">Kingsmen</a><a href="#map" aria-current="page"><Network/> Neural Map</a><a href="#manual">Manual</a></nav>
 <button className="install" onClick={()=>{setModal('Install the pilot');setPlaying(false)}}>{offline?<WifiOff/>:installed?<Check/>:<Download/>}{offline?'Offline':installed?'Installed':'Install app'}</button></header>
 <main>
 <div className="heading"><div><small>KINGSMEN  /  NEURAL MAP</small><h1>Knowing God <i>and Seeking His Face</i></h1></div>
 <button className="trail" onClick={()=>{setPlaying(false);setModal('Our founding testimony')}}><CircleHelp/>Our story</button></div>
 <div className="board">
 <section className="cosmos" aria-label="Explore the weekly themes">
 <div className="tools"><div className="segments">{['3D','2D','List'].map(v=><button key={v} aria-pressed={view===v} onClick={()=>{setPlaying(false);setView(v);setOnly(false);setQuery('')}}>{v==='List'&&<List/>}{v}</button>)}</div>
 <select aria-label="Connection type" value={filter} onChange={e=>setFilter(+e.target.value)}>{filters.map((f,i)=><option key={f} value={i}>{f}</option>)}</select>
 <button aria-label="Search themes and Scripture" onClick={()=>{setView('List');setOnly(false);setPlaying(false);setTimeout(()=>document.getElementById('atlas-find')?.focus(),0)}}><Search/></button></div>
 {view==='List'?<div className="catalog"><input id="atlas-find" type="search" aria-label="Find a theme or Scripture" placeholder="Find a theme or Scripture" value={query} onChange={e=>setQuery(e.target.value)}/><button aria-pressed={only} onClick={()=>setOnly(!only)}><Bookmark/>Saved ({saved.length})</button>
 {matches.map(w=><button key={w.id} className="result" onClick={()=>{choose(w.i);setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}}><small>{num(w.i)}</small>{w.title}<ArrowRight/></button>)}{!matches.length&&<p>No matching themes. Try another phrase or clear the saved filter.</p>}</div>:<Cosmos names={names} key={view} current={current} edges={edges} until={until} choose={choose} flat={view==='2D'}/>}
 {view!=='List'&&<button className="focusLine" onClick={()=>document.getElementById('journey-detail').scrollIntoView({block:'start'})}>{t?'Week '+num(current)+' · '+names[current]:'Explore the foundation'}<ArrowRight/></button>}
 <div className="key"><span>Shared verse</span><span>Shared motif</span><span>Book only</span><b>{edges.length} links</b></div>
 <div className="time"><button aria-label={playing?'Pause replay':'Replay weeks'} onClick={()=>{if(!playing){if(until===22)jump(0);if(view==='List')setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}setPlaying(!playing)}}>{playing?<Pause/>:<Play/>}</button>
 <div><div className="dates"><strong>{until===22?'All 23 weeks':'Week '+num(until)+' of 23'}</strong><span>{until>0?date(0)+' – ':''}{date(until)} 2026</span></div><input type="range" aria-label="Show through week" min="0" max="22" value={until} onChange={e=>jump(+e.target.value)}/></div><button onClick={()=>{setUntil(22);setPlaying(false)}}>Show all</button></div>
 </section>
 <aside id="journey-detail" aria-label="Spiritual journey">
 {!t?<div className="foundation">
 <small>THE FOUNDATION</small>
 <h2>Many voices. <br/><i>One calling.</i></h2>
 <p>Speakers chose their own themes week by week. Looking back, we recognised the Holy Spirit drawing us together in one pursuit.</p>
 <blockquote>What do these weeks reveal about God, and how might we seek His face today?</blockquote>
 <button className="openStudy" onClick={replay}><Play/>Replay the journey</button>
 {last>=0&&<button className="resume" onClick={()=>choose(last)}>Return to week {num(last)}<ArrowRight/></button>}
 <h3>Explore a starting point</h3>
 <div className="connections">{[0,8,22].map(i=><button key={i} onClick={()=>{choose(i);setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}}><small>{num(i)}</small><span>{names[i]}<em>{date(i)} · {weeks[i].mainScripture.split(';')[0]}</em></span><ChevronRight/></button>)}</div>
 </div>:<>
 <button className="toRoot" onClick={()=>choose(-1)}><ChevronLeft/>Back to the foundation</button>
 <div className="meta"><small>WEEK {num(current)}  /  {date(current).toUpperCase()}</small><button aria-label={marked?'Unsave theme':'Save theme'} aria-pressed={marked} onClick={pin}><Bookmark fill={marked?'currentColor':'none'}/></button></div>
 <h2 aria-live="polite">{t.title}</h2>{t.inferred&&<p>Editorial title</p>}
 <p className="ref"><BookOpen/>{t.mainScripture||'See study references'}</p>
 <blockquote>{questions[t.id]}</blockquote>
 <button className="openStudy" onClick={()=>{setLast(current);save('selected',t.id)}} data-week={t.id}>Open devotional <ArrowRight/></button>
 <div className="switcher"><button disabled={!current} onClick={()=>choose(current-1)}><ChevronLeft/>Previous</button><button disabled={current===22} onClick={()=>choose(current+1)}>Next week<ChevronRight/></button></div>
 <h3>Connected themes <span>{related.length}</span></h3>
 <div className="connections">{related.map(e=>{
 const i=current===e.a?e.b:e.a
 const detail=filter||e.kind
 return <button key={e.id} onClick={()=>{choose(i);if(view==='List')setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}}><span>{names[i]}<em>{['','Verse','Motif','Book'][detail]} · {[e.sharedVerses,e.sharedMotifs,e.sharedBooks][detail-1].join(', ')}</em></span><ChevronRight/></button>
 })}{!related.length&&<p>No links for this week in the current view. Try All links or Show all.</p>}</div>
 </>}</aside></div>
 <footer><span>{ready?<><Check/>Public study available offline</>:ready===null&&!offline?'Checking offline access':'Offline copy unavailable'}</span> {update&&<button onClick={async()=>{
   const reg=await navigator.serviceWorker.getRegistration()
   if(reg?.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('apply-update')}
 }}>Update study</button>}<span>{view==='3D'?'Drag to rotate · ':''}Select a theme to trace its connections</span></footer>
 </main>
 <dialog ref={dialog} onClose={()=>setModal('')}><button aria-label="Close" onClick={()=>dialog.current.close()}><X/></button><h2>{modal}</h2>
 {modal==='Install the pilot'?<><p>On iPhone, open in Safari, choose Share and Add to Home Screen. On Android, use the browser menu to install or add to your home screen.</p><p>Only the public study is available offline. Saved themes and reflections stay on this device.</p>{promptEvent&&<button onClick={async()=>{await promptEvent.prompt();promptEvent=null;dialog.current.close()}}>Install now</button>}</>:modal==='Storage unavailable'?<p>Allow browser storage to save this theme.</p>:<><p>Knowing God and Seeking His Face was the thread a weekly speaker recognised across these messages. Speakers chose their subjects freely. Looking back, the connection felt Spirit-led.</p><p>More recently, the Sunday sermon has helped shape the week. Anyone in the congregation may bring that message.</p><p>Replay the weeks to see when a passage returned. The lines show shared references and themes. The central cross represents the founding testimony. It has no assigned date. The reflection questions are study prompts.</p><button onClick={()=>{dialog.current.close();replay()}}><Play/>Replay the journey</button></>}
 </dialog></div>
}
