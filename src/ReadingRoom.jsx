import Atlas from './Atlas.jsx';
import { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Compass, Network } from 'lucide-react';
import { ApplicationShell } from './vendor/sankofa-ui/navigation/ApplicationShell.jsx';
import { SiteFooter } from './vendor/sankofa-ui/navigation/SiteFooter.jsx';
import { Card } from './vendor/sankofa-ui/foundations/Card.jsx';
import { BlockingBusyOverlay } from './vendor/sankofa-ui/feedback/BlockingBusyOverlay.jsx';
import { nextPaint } from './vendor/sankofa-ui/native/overlayInert.js';
import { Button } from './vendor/sankofa-ui/foundations/Button.jsx';
import { startStudy, activeSection } from './kingsmen/app.js';
import Manual from './App.jsx';

const doors = [
  { href:'#kingsmen', label:'Kingsmen', action:'Open the devotional', line:'Read a passage, reflect in your own words, and revisit the thread at the end of the week.', icon:BookOpen, step:'01 · Read' },
  { href:'#manual', label:'Kingdom Manual', action:'Open the manual', line:'Work through foundational lessons, then choose a study zone to take the material further.', icon:Compass, step:'02 · Learn' },
  { href:'#map', label:'Neural Map', action:'Explore the map', line:'Trace shared Scripture references, books and motifs. Follow a connection back to a study.', icon:Network, step:'03 · Connect' },
];
const links = [{href:'#home',label:'Home'}, ...doors.map(({href,label})=>({href,label}))];
const studyTools = [['week','Devotional week'],['well','The Well'],['themes','Themes'],['scriptures','Scriptures'],['practice','Practice'],['studio','Word studio'],['saved','Saved studies']];

function WellArt() {
  return (
    <svg className="rr-art" viewBox="0 0 450 370" aria-hidden="true" focusable="false">
      <defs>
        <radialGradient id="rr-water"><stop stopColor="#9cbbdb" stopOpacity=".56"/><stop offset="1" stopColor="#122740" stopOpacity="0"/></radialGradient>
        <linearGradient id="rr-brass" x2="0" y2="1"><stop stopColor="#f8cd8c"/><stop offset="1" stopColor="#a86b41"/></linearGradient>
      </defs>
      <path fill="none" stroke="#6b8ca9" opacity=".25" d="M225 25 406 184 225 341 44 184Z M225 53 373 184 225 315 77 184Z"/>
      <circle cx="225" cy="185" r="135" fill="url(#rr-water)" opacity=".6"/>
      <g fill="none" stroke="url(#rr-brass)" strokeWidth="1.6">
        <path d="M127 230V153a98 98 0 0 1 196 0v77 M151 230v-77a74 74 0 0 1 148 0v77 M174 230v-77a51 51 0 0 1 102 0v77"/>
        <ellipse cx="225" cy="235" rx="100" ry="25"/><path d="M125 235v30c0 14 45 25 100 25s100-11 100-25v-30"/>
        <ellipse cx="225" cy="235" rx="72" ry="14"/><ellipse cx="225" cy="235" rx="43" ry="7"/>
        <path d="M225 170v45m-8-37h16 M209 306h32 M214 314h22"/>
      </g>
      <g fill="#f8cd8c"><circle cx="225" cy="53" r="3"/><circle cx="77" cy="184" r="3"/><circle cx="373" cy="184" r="3"/><circle cx="225" cy="315" r="3"/></g>
    </svg>
  );
}

function Home() {
  return <div id="welcome-view">
    <section className="rr-hero" aria-labelledby="reading-room-heading">
      <div className="rr-hero-copy">
        <p className="rr-eyebrow">Well of Christ Ministry</p>
        <h1 id="reading-room-heading">Reading Room</h1>
        <p className="rr-lead">Read the Word slowly. Follow a thread. Carry it into your week.</p>
        <Button className="rr-primary" data-view="week">Begin the devotional <ArrowRight size={18} aria-hidden="true" /></Button>
      </div>
      <WellArt />
    </section>
    <section className="rr-directory" aria-labelledby="directory-heading">
      <div className="rr-section-head"><p className="rr-eyebrow">The study collection</p><h2 id="directory-heading">Three ways into the Word</h2></div>
      <div className="rr-cards">
        {doors.map(({ href, label, action, line, icon, step }) => {
          const Icon=icon;
          return <Card key={href} title={label} eyebrow={step} className="rr-card" footer={<a href={href}>{action} <ArrowRight size={17} aria-hidden="true" /></a>}>
            <Icon className="rr-card-icon" size={20} aria-hidden="true" /><p>{line}</p>
          </Card>;
        })}
      </div>
    </section>
  </div>;
}

export default function ReadingRoom() {
  const [section, setSection] = useState(activeSection);
  const [busy, setBusy] = useState(true);
  useEffect(() => {
    document.getElementById('boot')?.remove();
    const stop=startStudy(setSection);
    let live=true;
    let deadline;
    const fontsReady=Promise.race([document.fonts?.ready ?? Promise.resolve(),new Promise(resolve=>{deadline=setTimeout(resolve,900)})]);
    fontsReady.catch(()=>{}).then(()=>nextPaint()).then(()=>{clearTimeout(deadline);if(live)setBusy(false)});
    return ()=>{live=false;clearTimeout(deadline);stop()};
  }, []);
  return <>
  <BlockingBusyOverlay isBusy={busy} inertSelector="#rr-surface" title="Opening the Reading Room" subtitle="Preparing the study collection" className="rr-loader" />
  <div id="rr-surface" inert={busy}>
  {section==='map' && <Atlas />}
  <div hidden={section==='map'}>
  <ApplicationShell className="rr-shell" brand={<span className="rr-brand"><span aria-hidden="true"><svg width="17" height="17" viewBox="0 0 24 24" fill="none"><path d="M12 3v18M5 9h14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/></svg></span> <span>Well of Christ</span></span>} links={links} activeHref={'#'+section} contentId="study-content"
    footer={<SiteFooter brand="Well of Christ" groups={[{label:'Study collection',links:doors.map(({href,label})=>({href,label}))}]}>
      <div className="rr-footer-note"><p>Well of Christ Ministry</p><p>Your reflections stay in this browser. Avoid entering confidential details on shared devices.</p></div>
    </SiteFooter>}>
    <div className="rr-utility"><span>Scripture · Study · Reflection</span><Button id="theme" variant="ghost" size="sm" aria-label="Switch colour theme">Dark mode</Button></div>
    <Home />
    <div id="study-layout" className="layout" hidden>
      <nav className="sidebar" aria-label="Kingsmen study tools" id="nav">
        <label htmlFor="study-tool">Study tools</label>
        <select id="study-tool" defaultValue="week">{studyTools.map(([id,label])=><option key={id} value={id}>{label}</option>)}</select>
        <span id="count" hidden />
      </nav>
      <div id="main" className="workspace" tabIndex="-1" />
    </div>
    <div id="manual-view" tabIndex="-1" hidden><Manual /></div>
    <div id="announce" className="status" role="status" aria-live="polite" hidden />
  </ApplicationShell></div></div></>;
}
