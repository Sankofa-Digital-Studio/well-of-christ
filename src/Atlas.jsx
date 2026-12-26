import PathTrail from './PathTrail'
import {useEffect,useRef,useState} from 'react'
import {ArrowRight, BookOpen, Bookmark, ChevronLeft, ChevronRight, CircleHelp, List, Pause, Play, Search, X} from 'lucide-react'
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
export default function Atlas({focusId,onChoose}){
 const [current,setCurrent]=useState(()=>index(focusId))
 const [last,setLast]=useState(()=>index(get('selected','')))
 const [until,setUntil]=useState(22),[playing,setPlaying]=useState(false),[filter,setFilter]=useState(0)
 const [view,setView]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D'),[query,setQuery]=useState(''),[modal,setModal]=useState('')
 const [saved,setSaved]=useState(()=>Array.isArray(get('saved',[]))?get('saved',[]):[]),[only,setOnly]=useState(false)
 const dialog=useRef(null)
 const t=weeks[current]
 const marked=t&&saved.includes(t.id)
 const edges=links.filter(e=>Math.max(e.a,e.b)<=until&&(!filter||[e.sharedVerses,e.sharedMotifs,e.sharedBooks][filter-1].length))
 const related=edges.filter(e=>[e.a,e.b].includes(current)).sort((a,b)=>a.kind-b.kind)
 const first=related[0]
 const type=first&&(filter||first.kind)
 const match=first&&[first.sharedVerses,first.sharedMotifs,first.sharedBooks][type-1][0]
 const otherWeek=first&&((current===first.a?first.b:first.a)+1)
 useEffect(()=>{if(modal)dialog.current.showModal()},[modal])
 useEffect(()=>{
   if(!playing)return
   const id=setTimeout(()=>{
     if(until>=22){setPlaying(false);return}
     setUntil(until+1);setCurrent(until+1);onChoose(weeks[until+1].id)
     if(until===21)setPlaying(false)
   },5500)
   return ()=>clearTimeout(id)
 },[until,playing,onChoose])
 function choose(i){
   setPlaying(false);setCurrent(i)
   if(i<0){window.scrollTo(0,0);setUntil(22);setFilter(0);setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D');return}
   onChoose(weeks[i].id);setLast(i);save('selected',weeks[i].id);setUntil(Math.max(until,i))
 }
 function replay(){window.scrollTo(0,0);setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D');setFilter(0);jump(0);setPlaying(true)}
 function jump(i){setPlaying(false);setUntil(i);setCurrent(i);onChoose(weeks[i].id)}
 function pin(){const next=marked?saved.filter(id=>id!==t.id):[...saved,t.id];if(save('saved',next))setSaved(next);else setModal('Storage unavailable')}
 const matches=weeks.map((w,i)=>({...w,i})).filter(w=>(!only||saved.includes(w.id))&&[w.title,w.mainScripture,...w.motifs,...w.books,...data.scriptures.filter(s=>s.themeId===w.id).map(s=>s.ref)].join(' ').toLowerCase().includes(query.toLowerCase().trim()))
 return <><PathTrail label="Neural Map" href="#map" detail={t?'Week '+(current+1):view==='List'?'Search':null} onParent={()=>choose(-1)}/>
 <div className="atlas">
 <div className="mapInner">
 <div className="heading"><div><h1>The 2026 <i>journey</i></h1><p>Choose a week to see which passages and themes it shares.</p></div>
 <button className="trail" onClick={()=>{setPlaying(false);setModal('The 2026 testimony')}}><CircleHelp/>Our story</button></div>
 <div className="board">
 <section className="cosmos" aria-label="Explore the weekly themes">
 <div className="tools"><div className="segments">{['3D','2D','List'].map(v=><button key={v} aria-pressed={view===v} onClick={()=>{setPlaying(false);setView(v);setOnly(false);setQuery('')}}>{v==='List'&&<List/>}{v}</button>)}</div>
 <select aria-label="Connection type" value={filter} onChange={e=>setFilter(+e.target.value)}>{filters.map((f,i)=><option key={f} value={i}>{f}</option>)}</select>
 <button aria-label="Search themes and Scripture" onClick={()=>{setView('List');setOnly(false);setPlaying(false);setTimeout(()=>document.getElementById('atlas-find')?.focus(),0)}}><Search/></button></div>
 {view==='List'?<div className="catalog"><input id="atlas-find" type="search" aria-label="Find a theme or Scripture" placeholder="Find a theme or Scripture" value={query} onChange={e=>setQuery(e.target.value)}/><button aria-pressed={only} onClick={()=>setOnly(!only)}><Bookmark/>Saved ({saved.length})</button>
 {matches.map(w=><button key={w.id} className="result" onClick={()=>{choose(w.i);setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}}><small>{num(w.i)}</small>{w.title}<ArrowRight/></button>)}{!matches.length&&<p>No matching themes. Try another phrase or clear the saved filter.</p>}</div>:<Cosmos filtered={filter!==0} names={names} key={view} current={current} edges={edges} until={until} choose={choose} flat={view==='2D'}/>}
 {view!=='List'&&<button className="focusLine" onClick={()=>document.getElementById('journey-detail').scrollIntoView({block:'start'})}>{t?<span>{first?'Week '+(current+1)+' shares '+match+' with Week '+otherWeek:'Week '+(current+1)+' · '+names[current]}<em>{first?'See shared passages and themes':'Open study details'}</em></span>:'Explore the 2026 theme'}<ArrowRight/></button>}
 <div className="key"><span>Year theme</span><span>Verse</span><span>Motif</span><span>Book</span><b>{edges.length} links</b></div>
 <div className="time"><button aria-label={playing?'Pause replay':'Replay weeks'} onClick={()=>{if(!playing){if(until===22)jump(0);if(view==='List')setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}setPlaying(!playing)}}>{playing?<Pause/>:<Play/>}</button>
 <div><div className="dates"><strong>{until===22?'All 23 weeks':'Week '+num(until)+' of 23'}</strong><span>{until>0?date(0)+' – ':''}{date(until)} 2026</span></div><input type="range" aria-label="Show through week" min="0" max="22" value={until} onChange={e=>jump(+e.target.value)}/></div><button onClick={()=>{setUntil(22);setPlaying(false)}}>Show all</button></div>
 </section>
 <aside id="journey-detail" aria-label="Spiritual journey">
 {!t?<div className="foundation">
 <small>2026  /  KINGSMEN</small>
 <h2>One theme, <i>23 weeks</i></h2>
 <p>Each gold branch leads to a Kingsmen study. The men chose their own topics. Looking back, one speaker recognised the Holy Spirit’s guidance in how often they returned to the year’s theme.</p>
 <blockquote>What do these weeks reveal about God, and how might we seek His face today?</blockquote>
 <button className="openStudy" onClick={replay}><Play/>Replay the journey</button>
 {last>=0&&<button className="resume" onClick={()=>choose(last)}>Return to week {num(last)}<ArrowRight/></button>}
 <h3>Explore a starting point</h3>
 <div className="connections">{[0,8,22].map(i=><button key={i} onClick={()=>{choose(i);setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}}><small>{num(i)}</small><span>{names[i]}<em>{date(i)} · {weeks[i].mainScripture.split(';')[0]}</em></span><ChevronRight/></button>)}</div>
 </div>:<>
 <button className="toRoot" onClick={()=>choose(-1)}><ChevronLeft/>Back to the 2026 theme</button>
 <div className="meta"><small>WEEK {num(current)}  /  {date(current).toUpperCase()}</small><button aria-label={marked?'Unsave theme':'Save theme'} aria-pressed={marked} onClick={pin}><Bookmark fill={marked?'currentColor':'none'}/></button></div>
 <h2 aria-live="polite">{t.title}</h2>{t.inferred&&<p>Editorial title</p>}
 <p className="ref"><BookOpen/>{t.mainScripture||'See study references'}</p>
 <blockquote>{questions[t.id]}</blockquote>
 {first&&<p className="linkHint">{['','Shared verse','Shared motif','Shared book'][type]} with Week {otherWeek} <strong>{match}</strong></p>}
 <button className="openStudy" onClick={()=>{setLast(current);save('selected',t.id)}} data-week={t.id}>Open devotional <ArrowRight/></button>
 <div className="switcher"><a href="#research" onClick={()=>onChoose(t.id)}>Journal in Atlas</a><a href="#manual" onClick={()=>onChoose(t.id)}>Bible Manual</a></div>
 <div className="switcher"><button disabled={!current} onClick={()=>choose(current-1)}><ChevronLeft/>Previous</button><button disabled={current===22} onClick={()=>choose(current+1)}>Next week<ChevronRight/></button></div>
 <h3>Connected themes <span>{related.length}</span></h3>
 <div className="connections">{related.map(e=>{
 const i=current===e.a?e.b:e.a
 const detail=filter||e.kind
 return <button key={e.id} onClick={()=>{choose(i);if(view==='List')setView(window.matchMedia('(prefers-reduced-motion: reduce)').matches?'2D':'3D')}}><span>{names[i]}<em>{['','Verse','Motif','Book'][detail]} · {[e.sharedVerses,e.sharedMotifs,e.sharedBooks][detail-1].join(', ')}</em></span><ChevronRight/></button>
 })}{!related.length&&<p>No links for this week in the current view. Try All links or Show all.</p>}</div>
 </>}</aside></div>
 </div>
 <details className="patterns"><summary>What did we return to? · 2026 study patterns</summary>
 <p>Each bar counts the weeks tagged with a motif. One week may have several motifs. Select a motif to study its weeks.</p>
 {[...new Set(weeks.flatMap(w=>w.motifs))].map(m=>[m,weeks.filter(w=>w.motifs.includes(m)).length]).sort((a,b)=>b[1]-a[1]).map(([m,n])=><button key={m} onClick={()=>{setQuery(m);setOnly(false);setView('List');setPlaying(false);requestAnimationFrame(()=>document.querySelector('.catalog')?.scrollIntoView({block:'center'}))}}><span>{m}</span><meter value={n} max={weeks.length}/><b>{n} / {weeks.length}</b></button>)}
 <p>Which passages deserve another reading? Which parts of the year’s calling would you like to explore more deeply?</p>
 </details>
 <dialog ref={dialog} onClose={()=>setModal('')}><button aria-label="Close" onClick={()=>dialog.current.close()}><X/></button><h2>{modal}</h2>
 {modal==='Storage unavailable'?<p>Allow browser storage to save this theme.</p>:<><p>Knowing God and Seeking His Face was the thread a weekly speaker recognised across these messages. Speakers chose their subjects freely. Looking back, the connection felt Spirit-led.</p><p>More recently, the Sunday sermon has helped shape the week. Anyone in the congregation may bring that message.</p><p>Replay the weeks to see when a passage returned. The lines show shared references and themes. The centre returns you to the theme for 2026. The links describe the archive. The testimony is a speaker’s account of the Holy Spirit’s guidance. The reflection questions are study prompts.</p><button onClick={()=>{dialog.current.close();replay()}}><Play/>Replay the journey</button></>}
 </dialog></div></>
}
