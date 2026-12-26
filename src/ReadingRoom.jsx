import PathTrail from './PathTrail'
import {createElement,useEffect,useState} from 'react'
import {House, BookOpen, Network, LibraryBig, LockKeyhole, ArrowRight, Sun, Moon, ChevronRight, Waves, Bookmark, UsersRound} from 'lucide-react'
import {startStudy,studyState,followWeek} from './kingsmen/app.js'
import Manual from './App.jsx'
import Atlas from './Atlas.jsx'
import Install from './Install.jsx'
import Research from './Research.jsx'
import Waters from './Waters.jsx'
import data from './kingsmen/study-data.json'
import {questions} from './questions'
import logo from './wcm.webp'

const doors=[
 {href:'#home',label:'Journey',icon:House},
 {href:'#kingsmen',label:'Kingsmen',icon:UsersRound},
 {href:'#map',label:'Neural Map',icon:Network},
 {href:'#manual',label:'Bible Manual',icon:LibraryBig},
 {href:'#research',label:'Atlas',icon:LockKeyhole}
]
const studyTools=[['week','Devotional week'],['well','The Well'],['themes','Themes'],['scriptures','Scriptures'],['practice','Practice'],['studio','Word studio'],['saved','Saved studies']]
const days=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']
const number=t=>data.themes.findIndex(w=>w.id===t.id)+1
const dates=t=>t.start?new Date(t.start+'T12:00:00').toLocaleDateString('en-GB',{month:'short',day:'numeric',year:'numeric'}):'Personal study'
const texts=(t,d)=>data.scriptures.filter(s=>s.themeId===t.id&&s.dayShort===days[d].slice(0,3)).map(s=>s.ref).join(' · ')
function ApplicationShell({section,children}){
 return <div className="rr-shell journeyShell" data-page={section}>
  <a className="skip" href="#study-content" onClick={e=>{e.preventDefault();document.getElementById('study-content').focus()}}>Skip to content</a>
  <header className="mast"><div className="rail">
   <a href="#home" className="identity"><img src={logo} width="24" height="24" alt=""/><span>Well of Christ<small>JOHN 4:14</small></span></a>
   <nav className="mainLinks" aria-label="Study spaces">{doors.map(({href,label,icon:Icon})=><a key={href} href={href} aria-current={href==='#'+section?'page':undefined}>{createElement(Icon)}{label}</a>)}</nav>
   <div className="utilities"><button className="smallAction" id="appearance" aria-label="Switch colour theme" onClick={()=>document.getElementById('theme').click()}><Moon/><Sun/></button><button hidden id="theme"/><Install/></div>
  </div></header>
  <main id="study-content" tabIndex={-1}>{children}</main>
 </div>
}
function Thread({state}){
 const {week,day,section}=state
 const current=number(week)
 return <div className="thread">
  <a href="#kingsmen"><BookOpen/><span><small>{current?'2026  ·  Week '+current:'Study'}  /  {days[day]}</small><strong>{week.title}</strong></span></a>
  <div>{section!=='map'&&<a href="#map"><Network/>{current?'Trace week':'2026 map'}</a>}
  {section!=='research'&&<a href="#research"><LockKeyhole/>Journal</a>}</div>
 </div>
}
function Home({state,year,setYear}){
 const {day,week,started}=state
 const n=number(week)
 const connections=data.edges.filter(e=>[e.source,e.target].includes(week.id)).sort((a,b)=>b.sharedVerses.length-a.sharedVerses.length||b.sharedMotifs.length-a.sharedMotifs.length)
 const shared=connections[0]?.sharedVerses[0]
 const count=shared?connections.filter(e=>e.sharedVerses.includes(shared)).length:0
 const next=year==='2027'
 return <div className="homeScreen">
 <section className="horizon">
 <div className="waters"><Waters selected={week.id} rain={next}/></div>
 <div className="heroCopy">
 <div className="season"><select aria-label="Annual theme" value={year} onChange={e=>setYear(e.target.value)}><option>2026</option><option>2027</option></select>Theme of the year</div>
 <h1>{next?<>Let it <i>rain</i></>:<>Knowing God<br/><i>and Seeking His Face</i></>}</h1>
 {next?<><p>The 2027 journey begins with this theme. There are no published weeks yet.</p><button className="action" onClick={()=>setYear('2026')}>Return to 2026 <ArrowRight/></button></>:<>
 <p>Explore 23 weeks of Bible study from Kingsmen, the men’s fellowship at Well of Christ.</p>
 <div className="heroActions"><a className="action" href="#kingsmen">{started?'Resume '+days[day]:'Start Week 1'} <ArrowRight/></a><a href="#map"><Network/>See the map</a></div></>}
 </div>
 </section>
 <div className="chapterTitle"><h2>{next?'From the 2026 archive':started?'Continue your journey':'Your journey'}</h2><a href="#saved"><Bookmark/>Saved studies</a></div>
 <div className="readingGrid">
 <section className="sheet today">
 <div className="overline"><UsersRound/> Kingsmen {n?'  /  Week '+String(n).padStart(2,'0'):''}<time>{dates(week)}</time></div>
 <h2>{week.title}</h2>
 <p className="verse"><BookOpen/>{texts(week,day)||week.mainScripture||'Choose a reading'}</p>
 <div className="daystrip">{days.map((d,i)=><button key={d} data-week={week.id} data-start-day={i} aria-pressed={day===i} aria-label={'Read '+d}>{d.slice(0,3)}</button>)}</div>
 <p className="meditate">{day===5?'Which Scripture stayed with you this week?':questions[week.id]||'How will you respond to this passage?'}</p>
 <a className="inlineLink" href="#kingsmen">{day===5?'Open Saturday’s summary':'Open '+days[day]+'’s study'}<ArrowRight/></a>
 </section>
 <section className="sheet connected">
 <div className="overline"><Network/> Neural Map</div>
 <h2>{n?'Connected weeks':'The 2026 journey'}</h2>
 {shared&&<p className="whyLinked">Week {n} also includes {shared}. {count===1?'One other week uses':count+' other weeks use'} this verse.</p>}
 {connections.slice(0,2).map(e=>{
 const t=data.themes.find(t=>t.id===(week.id===e.source?e.target:e.source))
 return <a key={e.id} href="#map" onClick={()=>followWeek(t.id)}><span>{t.title}<small>{e.sharedVerses.length?'Verse · '+e.sharedVerses[0]:e.sharedMotifs.length?'Motif · '+e.sharedMotifs[0]:'Book · '+e.sharedBooks[0]}</small></span><ChevronRight/></a>
 })}
 <a className="inlineLink" href="#map" onClick={()=>{if(n)followWeek(week.id)}}>{n?'See all '+connections.length+' connections':'Explore the 23 weeks'} <ArrowRight/></a>
 </section>
 </div>
 <div className="continuations">
 <a href="#manual"><LibraryBig/><span><small>Bible Manual</small>The Well and the Cistern</span><ChevronRight/></a>
 <a href="#research"><LockKeyhole/><span><small>Atlas Research</small>My private journal</span><ChevronRight/></a>
 </div>
 <div className="sourceLine"><Waves/> Well of Christ · John 4:14</div>
 </div>
}
export default function ReadingRoom(){
 const [state,setState]=useState(studyState)
 const [year,setYear]=useState('2026')
 const {section,week,started}=state
 useEffect(()=>{
   document.getElementById('boot')?.remove()
   return startStudy(next=>{setState(next);if(next.section!=='home')setYear('2026')})
 },[])
 return <ApplicationShell section={section}>
 <div id="welcome-view">{section==='home'&&<Home state={state} year={year} setYear={setYear}/>}</div>
 {section==='kingsmen'&&<PathTrail label="Kingsmen" href="#kingsmen" detail={state.view==='week'?(number(week)?'Week '+number(week)+' / ':'')+days[state.day]:studyTools.find(([id])=>id===state.view)?.[1]}/>}
 {section==='research'&&<PathTrail label="Atlas Research"/>}
 {['research','kingsmen'].includes(section)&&state.view!=='week'&&<Thread state={state}/>}
 {section==='map'&&<Atlas focusId={started?week.id:null} onChoose={followWeek}/>}
 {section==='research'&&<Research state={state} passage={texts(week,state.day)} dayLabel={days[state.day]}/>}
 <div id="study-layout" className="layout" hidden>
  <nav className="sidebar" aria-label="Kingsmen study tools" id="nav">
   <label htmlFor="study-tool">Kingsmen</label>
   <select id="study-tool" defaultValue="week">{studyTools.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
   <span id="count" hidden/>
   <details><summary>How we meet</summary><p>Kingsmen is the men’s WhatsApp fellowship. The group leader selects a speaker who has spent at least a month listening regularly. From Monday to Friday he shares a morning voice note. The men can respond or pray. On Saturday he gathers the week into a summary, and each person can share the passage that stayed with him.</p><p>Speakers chose their own themes. More recently they have drawn on Sunday’s sermon, which may be given by the Apostle, a leader or a member of the congregation. These study references are from the archive.</p></details>
  </nav>
  <div id="main" className="workspace" tabIndex="-1"/>
 </div>
 <div id="manual-view" tabIndex="-1" hidden><Manual thread={<Thread state={state}/>} study={number(week)?'Week '+number(week)+' / '+days[state.day]:'My study'}/></div>
 <div id="announce" className="status" role="status" aria-live="polite" hidden/>
 </ApplicationShell>
}
