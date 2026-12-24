import {useEffect,useRef,useState} from 'react'
import {ArrowRight, BookOpen, Bookmark, Check, ChevronLeft, ChevronRight, CircleHelp, Compass, Download, List, Minus, Network, Pause, Play, Plus, RotateCcw, Search, X, WifiOff} from 'lucide-react'
import data from './kingsmen/study-data.json'
import './atlas.css'

// The coordinates set the opening composition. Depth follows the order of the weeks.
const weeks=data.themes
const names=['Darkness to Light','Righteousness','God’s Purpose','Chosen Nation','Servanthood','Courage & Faith','Intercession','Finding Rest in God','Solitary Prayer','My Own Garden','A Change of Heart','Peace Over Anxiety','Moving Forward','Focus on God','Love Your Neighbour','Obedience','Agreement','Mercy & Love','Entitlement','God’s Glory','The Lamb of God','Belief','Seeking the Kingdom']
const index=id=>weeks.findIndex(t=>t.id===id)
const links=data.edges.map(e=>({...e,a:index(e.source),b:index(e.target),kind:e.sharedVerses.length?1:e.sharedMotifs.length?2:3}))
const filters=['All links','Shared verse','Shared motif','Same book']
const origin=[[139,142],[386,63],[244,107],[207,232],[497,138],[680,82],[620,215],[380,244],[157,324],[692,355],[485,386],[547,305],[325,430],[76,245],[288,346],[319,155],[666,160],[596,432],[75,391],[431,463],[560,57],[206,423],[707,260]]
const date=i=>new Date(weeks[i].start+'T12:00:00').toLocaleDateString('en-GB',{day:'numeric',month:'short'})
const num=i=>String(i+1).padStart(2,'0')
function get(key,fallback){try{return JSON.parse(localStorage.getItem('woc-map-'+key))??fallback}catch{return fallback}}
function save(key,value){try{localStorage.setItem('woc-map-'+key,JSON.stringify(value));return true}catch{return false}}
let promptEvent
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
function Sky({current,choose,edges,until,flat}){
 const [angle,setAngle]=useState(0),[zoom,setZoom]=useState(1)
 const drag=useRef(null)
 const [compact,setCompact]=useState(()=>window.innerWidth<=620)
 useEffect(()=>{
   const mq=window.matchMedia('(max-width: 620px)')
   const changed=()=>setCompact(mq.matches)
   mq.addEventListener('change',changed)
   return ()=>mq.removeEventListener('change',changed)
 },[])
 const near=new Set(edges.flatMap(e=>e.a===current?[e.b]:e.b===current?[e.a]:[]))
 const points=origin.map(([x,y],i)=>{
   const z=(i-11)*11, dx=x-390
   const depth=flat?0:z*Math.cos(angle)-dx*Math.sin(angle)
   const scale=zoom*1000/(1000-depth)
   return {i,x:390+(flat?dx:dx*Math.cos(angle)+z*Math.sin(angle))*scale,y:255+(y-255)*scale,s:scale}
 })
 const stars=Array.from({length:270},(_,i)=><circle key={i} cx={((i+36)**3*17%791)} cy={((i+19)**3*11%503)} r={i%13===0?1.2:.65} fill="#a1e2ff" opacity={.1+i%5*.095}/>)
 const visible=points.slice(0,until+1)
 const placed=[]
 const labels=new Map()
 for(const p of [...visible].sort((a,b)=>Number(b.i===current)-Number(a.i===current)||Number(near.has(b.i))-Number(near.has(a.i))||b.s-a.s)){
   if(compact&&placed.length>=5)break
   if(p.x<0||p.x>780||p.y<0||p.y>510)continue
   const width=names[p.i].length*(compact?13.5:7.5)+16
   const x=Math.max(width/2+5,Math.min(775-width/2,p.x))
   for(const dy of p.i===current?[compact?52:40,-36]:[compact?42:28,-22]){
     const y=p.y+dy
     if(y<(compact?30:15)||y>499||placed.some(l=>Math.abs(l.y-y)<(compact?36:21)&&Math.abs(l.x-x)<(l.width+width)/2)||visible.some(o=>o!==p&&Math.abs(o.y-y+5)<(compact?28:19)&&Math.abs(o.x-x)<width/2+10))continue
     placed.push({x,y,width});labels.set(p.i,[x,y]);break
   }
 }
 return <div className="sky">
 <svg viewBox="0 0 780 510" aria-label="Weekly theme network. Use the theme list for keyboard navigation." role="img"
 onPointerDown={e=>{if(!flat){drag.current={x:e.clientX,angle};e.currentTarget.setPointerCapture(e.pointerId)}}}
 onPointerMove={e=>{if(drag.current)setAngle(drag.current.angle+(e.clientX-drag.current.x)*.009)}}
 onPointerCancel={()=>drag.current=null} onPointerUp={e=>{
   const d=drag.current;drag.current=null
   if(d&&Math.abs(d.x-e.clientX)>5)return
   const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(e.currentTarget.getScreenCTM().inverse())
   const closest=visible.map(o=>({...o,r:Math.hypot(o.x-p.x,o.y-p.y)})).sort((a,b)=>a.r-b.r)[0]
   if(closest.r<31)choose(closest.i)
   else for(const [i,[x,y]] of labels)if(Math.abs(y-p.y-6)<(compact?18:12)&&Math.abs(x-p.x)<names[i].length*(compact?7:4))choose(i)
 }}>
 <defs>{['#63e6da','#ffce77'].map((c,i)=><g key={c}>
 <radialGradient id={'halo'+i}><stop stopColor={c} stopOpacity=".65"/><stop offset=".38" stopColor={c} stopOpacity=".18"/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient>
 <radialGradient id={'pearl'+i} cx=".32" cy=".27" r=".8"><stop stopColor="white"/><stop offset=".53" stopColor={c}/><stop offset="1" stopColor={i?'#aa651c':'#137686'}/></radialGradient></g>)}</defs>
 {stars}
 <g fill="none" stroke="#86bfd8" opacity=".14">{[123,181,237].map(r=><circle key={r} cx="390" cy="255" r={r} strokeDasharray="2 6"/>)}<ellipse cx="390" cy="255" rx="368" ry="171" transform="rotate(-16 390 255)"/></g>
 {edges.map(e=>{
   const a=points[e.a],b=points[e.b],hot=[e.a,e.b].includes(current),gold=e.kind===1
   return <path key={e.id} d={'M'+a.x+' '+a.y+' Q'+((a.x+b.x)/2+(a.y-b.y)*.12)+' '+((a.y+b.y)/2+(b.x-a.x)*.12)+' '+b.x+' '+b.y} fill="none" stroke={gold?'#ffd589':'#74d7e8'} strokeWidth={hot?gold?2:1.25:.9} strokeDasharray={e.kind===3?'3 5':undefined} opacity={hot?gold?1:.64:gold?.54:.16}/>
 })}
 {visible.map(({x,y,s,i})=>{
   const chosen=i===current,n=chosen?1:0,r=chosen?15:Math.max(6,Math.min(11,8*s)),c=chosen?'#ffda90':'#87f3ef'
   return <g transform={'translate('+x+' '+y+')'} key={i} opacity={chosen||near.has(i)?1:.72} style={{cursor:'pointer'}}><title>{weeks[i].title}</title>
    <circle r={r*4.3} fill={'url(#halo'+n+')'}/><circle r={r+4} fill="none" stroke={c} opacity=".48"/>
    {chosen&&<circle r="25" stroke={c} fill="none" strokeDasharray="2 3"/>}
    <circle r={r} fill={'url(#pearl'+n+')'} stroke={c}/></g>
 })}
 {[...labels].map(([i,[x,y]])=><text key={i} x={x} y={y} textAnchor="middle" fontSize={i===current?17:14} fontWeight={i===current?700:500} fill={i===current?'#ffe1a0':near.has(i)?'#eefaff':'#aec8d7'} stroke="#081726" strokeWidth="4" paintOrder="stroke" style={{cursor:'pointer'}}>{names[i]}</text>)}
 </svg>
 <div className="skybuttons">{!flat&&<button aria-label="Rotate map" onClick={()=>setAngle(angle+.26)}><Compass/></button>}<button aria-label="Zoom in" disabled={zoom>=1.6} onClick={()=>setZoom(zoom+.2)}><Plus/></button><button aria-label="Zoom out" disabled={zoom<=.7} onClick={()=>setZoom(zoom-.2)}><Minus/></button><button aria-label="Reset map" onClick={()=>{setZoom(1);setAngle(0)}}><RotateCcw/></button></div>
 </div>
}

export default function Atlas(){
 const [current,setCurrent]=useState(()=>{const i=index(get('selected','finding-rest'));return i<0?7:i})
 const [until,setUntil]=useState(22),[playing,setPlaying]=useState(false),[filter,setFilter]=useState(0)
 const [view,setView]=useState('3D'),[query,setQuery]=useState(''),[modal,setModal]=useState('')
 const [saved,setSaved]=useState(()=>get('saved',[])),[only,setOnly]=useState(false)
 const [offline,setOffline]=useState(!navigator.onLine),[ready,setReady]=useState(false)
 const dialog=useRef(null)
 const t=weeks[current]
 const marked=saved.includes(t.id)
 const edges=links.filter(e=>Math.max(e.a,e.b)<=until&&(!filter||[e.sharedVerses,e.sharedMotifs,e.sharedBooks][filter-1].length))
 const related=edges.filter(e=>[e.a,e.b].includes(current)).sort((a,b)=>a.kind-b.kind)
 useEffect(()=>{
   const update=()=>setOffline(!navigator.onLine)
   window.addEventListener('online',update);window.addEventListener('offline',update)
   navigator.serviceWorker?.ready.then(async()=>{
     const cache=await caches.keys()
     setReady(cache.some(key=>key.startsWith('woc-public-')) && !!(await caches.match('/')))
   }).catch(()=>setReady(false))
   return ()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update)}
 },[])
 useEffect(()=>{if(modal)dialog.current.showModal()},[modal])
 useEffect(()=>{
   if(!playing)return
   const id=setTimeout(()=>{
     if(until>=22){setPlaying(false);return}
     setUntil(until+1);setCurrent(until+1)
     if(until===21)setPlaying(false)
   },2400)
   return ()=>clearTimeout(id)
 },[until,playing])
 function choose(i){setPlaying(false);setCurrent(i);save('selected',weeks[i].id);setUntil(Math.max(until,i))}
 function jump(i){setPlaying(false);setUntil(i);setCurrent(i)}
 function pin(){const next=marked?saved.filter(id=>id!==t.id):[...saved,t.id];if(save('saved',next))setSaved(next);else setModal('Storage unavailable')}
 const matches=weeks.map((w,i)=>({...w,i})).filter(w=>(!only||saved.includes(w.id))&&[w.title,w.mainScripture,...w.motifs,...w.books,...data.scriptures.filter(s=>s.themeId===w.id).map(s=>s.ref)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 return <div className="atlas">
 <header><a className="wc" href="#home"><svg width="40" height="42" viewBox="0 0 40 42" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 30V18a16 16 0 0 1 32 0v12M9 28V18a11 11 0 0 1 22 0v10M20 10v17M14 16h12"/><ellipse cx="20" cy="31" rx="16" ry="4"/><path d="M10 38q10 3 20 0"/></svg>Well of Christ</a>
 <nav><a href="#home">Reading Room</a><a href="#kingsmen">Kingsmen</a><a href="#map" aria-current="page"><Network/> Neural Map</a><a href="#manual">Manual</a></nav>
 <button className="install" onClick={()=>{setModal('Install the pilot');setPlaying(false)}}>{offline?<WifiOff/>:<Download/>}{offline?'Offline':'Install app'}</button></header>
 <main>
 <div className="heading"><div><small>KINGSMEN  /  PILOT</small><h1>Neural Map</h1></div>
 <button aria-label="Our founding theme and replay" className="trail" onClick={()=>{setPlaying(false);setModal('Knowing God and Seeking His Face')}}><span>Our founding theme</span>Knowing God and Seeking His Face <CircleHelp/></button></div>
 <div className="board">
 <section className="cosmos" aria-label="Explore the weekly themes">
 <div className="tools"><div className="segments">{['3D','2D','List'].map(v=><button key={v} aria-pressed={view===v} onClick={()=>{setPlaying(false);setView(v);setOnly(false);setQuery('')}}>{v==='List'&&<List/>}{v}</button>)}</div>
 <select aria-label="Connection type" value={filter} onChange={e=>setFilter(+e.target.value)}>{filters.map((f,i)=><option key={f} value={i}>{f}</option>)}</select>
 <button aria-label="Search themes and Scripture" onClick={()=>{setView('List');setOnly(false);setPlaying(false);setTimeout(()=>document.getElementById('atlas-find')?.focus(),0)}}><Search/></button></div>
 {view==='List'?<div className="catalog"><input id="atlas-find" type="search" aria-label="Find a theme or Scripture" placeholder="Find a theme or Scripture" value={query} onChange={e=>setQuery(e.target.value)}/><button aria-pressed={only} onClick={()=>setOnly(!only)}><Bookmark/>Saved ({saved.length})</button>
 {matches.map(w=><button key={w.id} className="result" onClick={()=>{choose(w.i);setView('3D')}}><small>{num(w.i)}</small>{w.title}<ArrowRight/></button>)}{!matches.length&&<p>No matching themes. Try another phrase or clear the saved filter.</p>}</div>:<Sky key={view} current={current} edges={edges} until={until} choose={choose} flat={view==='2D'}/>}
 <div className="key"><span>Shared verse</span><span>Shared motif</span><span>Book only</span><b>{edges.length} links</b></div>
 <div className="time"><button aria-label={playing?'Pause replay':'Replay weeks'} onClick={()=>{if(!playing){if(until===22)jump(0);if(view==='List')setView('3D')}setPlaying(!playing)}}>{playing?<Pause/>:<Play/>}</button>
 <div><div className="dates"><strong>{until===22?'All 23 weeks':'Through week '+num(until)}</strong><span>3 Jun – {date(until)} 2026</span></div><input type="range" aria-label="Show through week" min="0" max="22" value={until} onChange={e=>jump(+e.target.value)}/></div><button onClick={()=>{setUntil(22);setPlaying(false)}}>Show all</button></div>
 </section>
 <aside aria-label="Selected theme">
 <div className="meta"><small>WEEK {num(current)}  /  {date(current).toUpperCase()}</small><button aria-label={marked?'Unsave theme':'Save theme'} aria-pressed={marked} onClick={pin}><Bookmark fill={marked?'currentColor':'none'}/></button></div>
 <h2 aria-live="polite">{t.title}</h2>{t.inferred&&<p>Editorial title</p>}
 <p className="ref"><BookOpen/>{t.mainScripture||'See study references'}</p>
 <button className="openStudy" data-week={t.id}>Open devotional <ArrowRight/></button>
 <div className="switcher"><button disabled={!current} onClick={()=>choose(current-1)}><ChevronLeft/>Previous</button><button disabled={current===22} onClick={()=>choose(current+1)}>Next week<ChevronRight/></button></div>
 <h3>Connected themes <span>{related.length}</span></h3>
 <div className="connections">{related.map(e=>{
 const i=current===e.a?e.b:e.a
 const detail=filter||e.kind
 return <button key={e.id} onClick={()=>{choose(i);if(view==='List')setView('3D')}}><span>{names[i]}<em>{['','Verse','Motif','Book'][detail]} · {[e.sharedVerses,e.sharedMotifs,e.sharedBooks][detail-1].join(', ')}</em></span><ChevronRight/></button>
 })}{!related.length&&<p>No links for this week in the current view. Try All links or Show all.</p>}</div>
 </aside></div>
 <footer><span>{ready?<><Check/>Public study available offline</>:'Offline copy pending'}</span><span>{view==='3D'?'Drag to rotate · ':''}Select a theme to trace its connections</span></footer>
 </main>
 <dialog ref={dialog} onClose={()=>setModal('')}><button aria-label="Close" onClick={()=>dialog.current.close()}><X/></button><h2>{modal}</h2>
 {modal==='Install the pilot'?<><p>On iPhone, open in Safari, choose Share and Add to Home Screen. On Android, use the browser menu to install or add to your home screen.</p><p>Only the public study is available offline. Saved themes and reflections stay on this device.</p>{promptEvent&&<button onClick={async()=>{await promptEvent.prompt();promptEvent=null;dialog.current.close()}}>Install now</button>}</>:modal==='Storage unavailable'?<p>Allow browser storage to save this theme.</p>:<><p>One of our weekly speakers remembers how freely people chose their subjects. Looking back, they recognised the Holy Spirit drawing those different voices together.</p><p>More recently, the Sunday sermon has helped shape the week. Anyone in the congregation may bring that message.</p><p>Replay the weeks to see when a passage returned. The lines show shared references and themes. The founding testimony has no assigned week.</p><button onClick={()=>{dialog.current.close();setView('3D');setFilter(0);jump(0);setPlaying(true)}}><Play/>Replay the journey</button></>}
 </dialog></div>
}
