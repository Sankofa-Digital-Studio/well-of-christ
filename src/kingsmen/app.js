import {arrows} from './step-controls.js';
import DATA from './study-data.json';
import WELL from './well-guide.json';
import {renderWell, relatedChapters} from './well.js';
const $=id=>document.getElementById(id);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem('kingsmen-public:'+key))??fallback}catch{return fallback}};
function write(key,value){try{localStorage.setItem('kingsmen-public:'+key,JSON.stringify(value));return true}catch{return false}}
const themeBy=Object.fromEntries(DATA.themes.map(t=>[t.id,t]));
const scriptureBy=Object.fromEntries(DATA.scriptures.map(s=>[s.id,s]));
const days=['Mon','Tue','Wed','Thu','Fri','Sat'];
const full=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const storm={id:'storms-mark-4',title:'The Storms Inside Our Lives',mainScripture:'Mark 4:35–41',scriptureIds:[]};
const weekThemes=[storm,...DATA.themes];
let wellChapter=0;
let view='week',weekId=storm.id,day=0,themeId='',selected='finding-rest',exact=false,query='',month='all',page=0,book='all';
let journal=read('journal',{}),saved=read('saved',{}),mode=read('theme',null);
if(mode!=='light'&&mode!=='dark'){try{mode=localStorage.getItem('wcm_theme')==='dark'?'dark':'light'}catch{mode='light'}}
if(!journal||typeof journal!=='object'||Array.isArray(journal))journal={};if(!saved||typeof saved!=='object'||Array.isArray(saved))saved={};
let quiz=null,quizScore=0,quizAttempts=0;
const prompts=['Read the opening passage and pray for the person sharing.','Which word or phrase stayed with you?','What question would help you listen more closely?','Where does the passage meet what you are walking through?','Which connection would you bring into Saturday?','Choose your impact Scripture, golden thread and a response.'];
const refs=t=>t.scriptureIds.map(id=>scriptureBy[id]).filter(Boolean);
const chips=items=>'<div class="chips">'+items.map(x=>'<span class="chip">'+esc(x)+'</span>').join('')+'</div>';
const opt=(v,label,current)=>'<option value="'+esc(v)+'" '+(v===current?'selected':'')+'>'+esc(label)+'</option>';
const header=(title,sub)=>'<div class="stack"><h2>'+esc(title)+'</h2><p class="muted">'+esc(sub)+'</p></div>';
const empty=t=>'<div class="panel"><p class="muted">'+esc(t)+'</p></div>';
const pages=(total,size)=>{const count=Math.max(1,Math.ceil(total/size));return '<div class="pagination">'+arrows('page',page,count,'page')+'<small>'+total+' results</small></div>'};

const namedViews=new Set(['home','week','well','themes','scriptures','practice','studio','saved','map','manual']);
const route=()=>{const hash=location.hash.slice(1);return hash==='kingsmen'?'week':hash==='wellJourney'?'well':namedViews.has(hash)?hash:'home'};
const fragment=t=>t==='week'?'kingsmen':t;
function activeMain(){return $(view==='home'?'study-content':view==='manual'?'manual-view':'main')}
export function activeSection(t=route()) {return ['home','manual','map'].includes(t)?t:'kingsmen'}
let updateSection=()=>{};
function show(t,{historyEntry=true,focus=true}={}){
  if(!namedViews.has(t))return;
  if(view==='week')capture();
  if(historyEntry && location.hash!=='#'+fragment(t))history.pushState(null,'','#'+fragment(t));
  view=t;query='';page=0;themeId='';render();
  if(focus){activeMain().focus({preventScroll:true});window.scrollTo(0,0)}
}
function themeMode(){
  document.documentElement.dataset.theme=mode;
  document.documentElement.classList.toggle('dark',mode==='dark');
  $('theme').textContent=mode==='dark'?'Light mode':'Dark mode';
}

function updateCount(){$('count').textContent=Object.keys(saved).length}
function week(){return weekThemes.find(t=>t.id===weekId)||storm}
function entries(){if(!Array.isArray(journal[weekId]))journal[weekId]=Array.from({length:6},()=>({ref:'',note:'',action:'',done:false}));return journal[weekId]}
function capture(){if(!$('ref'))return;entries()[day]={ref:$('ref').value,note:$('note').value,action:$('action')?.value||'',done:$('done').checked}}
function saveWeek(){capture();const ok=write('journal',journal);if($('weekStatus'))$('weekStatus').textContent=ok?'Reflection saved in this browser.':'Storage unavailable. Keep this tab open or copy your draft.';if($('progress'))$('progress').value=entries().filter(e=>e.done).length;if($('completed'))$('completed').textContent=entries().filter(e=>e.done).length+' of 6 days recorded.'}
function renderWeek(){const t=week(),e=entries()[day]||{},r=refs(t).filter(s=>s.dayShort===days[day]),initial=e.ref||r.map(s=>s.ref).join('; ')||(day===0?t.mainScripture:'');return '<section class="hero"><span class="kicker">The Word · The Walk · The Return</span><h1>'+esc(t.title)+'</h1><p>Read the daily Word, carry it into prayer, and return on Saturday to trace the golden thread.</p><div class="row"><button type="button" data-view="well" class="well-hero-action">Explore the Architecture of the Well</button><a class="study-action" href="#manual">Open Kingdom Manual</a><a class="study-action" href="#map">Trace a theme in the map</a><span class="chip">Anchor · '+esc(t.mainScripture||'See archive references')+'</span></div></section><div class="panel field"><label for="weekSelect">Choose a devotional study</label><select id="weekSelect">'+weekThemes.map(x=>opt(x.id,x.title,weekId)).join('')+'</select><small>Historical studies from the archive; no live weekly schedule is inferred.</small></div><div class="split"><section class="panel stack rr-week-step" data-swipe="day"><div class="rr-step-top"><span class="kicker">Daily reflection</span>'+arrows('day',day,days.length,'day')+'</div><div class="rr-week-reading stack" tabIndex="0" aria-label="Daily reading prompt"><h2>'+full[day]+(day===5?' · Golden thread':' · Daily Word')+'</h2><p>'+prompts[day]+'</p>'+(day===0&&weekId===storm.id?'<p class="note">Lord Jesus, give us quiet hearts to hear Your Word, pray for one another and carry what we learn into our lives. Amen.</p>':'')+(r.length?chips(r.map(x=>x.ref)):'<small>No separate passage in the archive for this day. Add one you receive; do not infer a missing share.</small>')+'</div><form id="weekForm" class="stack"><div><label for="ref">'+(day===5?'Impact Scripture':'Scripture reference')+'</label><input id="ref" maxlength="250" value="'+esc(initial)+'"></div><div><label for="note">'+(day===5?'My golden thread':'Reflection or voice-note draft')+'</label><textarea id="note" maxlength="5000" placeholder="Write in your own words">'+esc(e.note)+'</textarea></div>'+('<div class="rr-action-slot"><label for="action">'+(day===5?'A response I choose (optional)':'Saturday response')+'</label><input id="action" maxlength="300"'+(day===5?'':' disabled placeholder="Available on Saturday"')+' value="'+esc(e.action)+'"></div>')+'<label class="check"><input id="done" type="checkbox" '+(e.done?'checked':'')+'>Mark this reflection recorded</label><div class="row"><button class="primary" type="submit">Save reflection</button><button type="button" id="share">Copy voice-note draft</button></div><p id="weekStatus" class="status" role="status"></p><textarea id="copyFallback" readonly hidden aria-label="Draft to copy manually"></textarea></form></section><aside class="panel stack"><h3>Your study week</h3><progress id="progress" max="6" value="'+entries().filter(x=>x.done).length+'"></progress><p id="completed" class="muted">'+entries().filter(x=>x.done).length+' of 6 days recorded.</p><p class="muted">Progress describes recorded activity only, not spiritual maturity.</p><h3>Collected passages</h3>'+chips(entries().map(x=>x.ref).filter(Boolean))+'<button data-view="themes">Explore related studies</button></aside></div>'}
function renderThemes(){if(themeId){const t=themeBy[themeId];if(!t)return empty('Study not found.');const related=DATA.edges.filter(e=>e.source===t.id||e.target===t.id);return '<div class="row"><button data-back-themes>← All themes</button><button data-week="'+esc(t.id)+'">Open devotional week</button></div><section class="panel stack"><span class="kicker">'+esc(t.start)+' · '+esc(t.end)+(t.inferred?' · Editorial title':'')+'</span><h2>'+esc(t.title)+'</h2><p>Anchor: '+esc(t.mainScripture||'Not specified')+'</p>'+chips(t.motifs)+(relatedChapters(WELL,t.id).length?'<div class="stack"><h3>Connected Well movements</h3><div class="well-links">'+relatedChapters(WELL,t.id).map(ch=>'<button data-well-chapter="'+WELL.chapters.indexOf(ch)+'">'+esc(ch.title)+'</button>').join('')+'</div></div>':'')+'</section><section class="panel stack"><h3>Recorded Scripture journey</h3>'+['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(day=>{const ss=refs(t).filter(s=>s.dayShort===day);return ss.length?'<div class="note"><strong>'+esc(day)+'</strong>'+ss.map(scriptureRow).join('')+'</div>':''}).join('')+'</section><section class="panel stack"><h3>Connected themes</h3>'+related.map(e=>'<button data-theme-id="'+esc(e.source===t.id?e.target:e.source)+'">'+esc(themeBy[e.source===t.id?e.target:e.source].title)+'</button>').join('')+'</section>'}
const filtered=DATA.themes.filter(t=>(month==='all'||t.start.startsWith(month)||t.end.startsWith(month))&&(t.title+' '+t.mainScripture+' '+t.books.join(' ')+' '+t.motifs.join(' ')).toLowerCase().includes(query.toLowerCase()));return header('Study archive','Explore the recorded weekly themes. Titles inferred in the original archive are marked editorial.')+'<div class="panel row"><div class="grow"><label for="search">Search themes</label><input id="search" value="'+esc(query)+'" placeholder="Rest, light, prayer…"></div><div class="grow"><label for="month">Month</label><select id="month">'+opt('all','All months',month)+[...new Set(DATA.themes.map(t=>t.start.slice(0,7)))].map(m=>opt(m,m,month)).join('')+'</select></div></div>'+(!filtered.length?empty('No matching themes.'):'<div class="grid">'+filtered.slice(page*6,page*6+6).map(t=>'<article class="panel card"><small>'+esc(t.start)+(t.inferred?' · Editorial title':'')+'</small><h3>'+esc(t.title)+'</h3><p class="muted">'+esc(t.mainScripture||'See passages')+'</p>'+chips(t.motifs)+'<button data-theme-id="'+esc(t.id)+'">Open study</button></article>').join('')+'</div>'+pages(filtered.length,6))}
function scriptureRow(s){return '<div class="row between" style="padding:7px 0"><div><strong>'+esc(s.ref)+'</strong><small style="display:block">'+esc(s.book)+' · '+esc(s.testament)+'</small></div><div class="row"><button data-save="'+esc(s.id)+'" aria-pressed="'+!!saved[s.id]+'">'+(saved[s.id]?'Saved':'Save')+'</button><button data-copy="'+esc(s.ref)+'">Copy ref</button></div></div>'}
function renderScriptures(){const f=DATA.scriptures.filter(s=>(book==='all'||s.book===book)&&(s.ref+' '+s.book+' '+themeBy[s.themeId]?.title).toLowerCase().includes(query.toLowerCase()));return header('Scripture library','References only. Read the full passage in your preferred Bible translation.')+'<div class="panel row"><div class="grow"><label for="search">Find a passage</label><input id="search" value="'+esc(query)+'" placeholder="John 15, Psalm…"></div><div class="grow"><label for="book">Bible book</label><select id="book">'+opt('all','All books',book)+[...new Set(DATA.scriptures.map(s=>s.book))].sort().map(x=>opt(x,x,book)).join('')+'</select></div></div>'+(!f.length?empty('No matching passages.'):'<section class="panel stack">'+f.slice(page*12,page*12+12).map(s=>'<div>'+scriptureRow(s)+'<small>'+esc(themeBy[s.themeId]?.title)+'</small></div>').join('')+'</section>'+pages(f.length,12))}
function renderMap(){const edges=DATA.edges.filter(e=>!exact||e.sharedVerses.length);const nodes=DATA.themes.map((t,i)=>({id:t.id,x:320+245*Math.cos(2*Math.PI*i/DATA.themes.length-Math.PI/2),y:310+245*Math.sin(2*Math.PI*i/DATA.themes.length-Math.PI/2),n:i+1}));const by=Object.fromEntries(nodes.map(n=>[n.id,n]));const eList=edges.filter(e=>e.source===selected||e.target===selected);const t=themeBy[selected];return '<section class="hero"><span class="kicker">Connect · Follow a theme</span><h1>Neural theme map</h1><p>Select a theme to find shared Scripture references, books and motifs. The connections are study prompts, not proof of interpretation.</p></section>'+'<div class="row"><button id="exact" aria-pressed="'+exact+'">Exact Scripture only</button><small>'+edges.length+' visible connections</small></div><div class="split"><section class="panel stack"><details class="rr-map-picker"><summary id="nodeSelect"><span>Choose theme</span><small>'+esc(t.title)+'</small></summary><div class="rr-theme-choices" aria-label="Themes">'+DATA.themes.map((item,i)=>'<button type="button" data-node="'+esc(item.id)+'" aria-pressed="'+(item.id===selected)+'"><span>'+(i+1)+'</span><span>'+esc(item.title)+'</span></button>').join('')+'</div></details><div class="map"><svg viewBox="0 0 640 620" role="group" aria-label="Interactive theme network">'+edges.map(e=>{const a=by[e.source],b=by[e.target];return '<line x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'" class="'+(e.sharedVerses.length?'exact ':'')+(e.source===selected||e.target===selected?'highlight':'')+'"/>'}).join('')+nodes.map(n=>'<g data-node="'+esc(n.id)+'" tabindex="0" role="button" aria-label="'+esc(themeBy[n.id].title)+'"><title>'+esc(themeBy[n.id].title)+'</title><circle cx="'+n.x+'" cy="'+n.y+'" r="17" class="'+(n.id===selected?'selected':'')+'"/><text x="'+n.x+'" y="'+(n.y+4)+'" text-anchor="middle" '+(n.id===selected?'style="fill:var(--surface)"':'')+'>'+n.n+'</text></g>').join('')+'</svg></div><small>Gold lines: shared Scripture reference. Other lines: shared book or motif. Select a node or the accessible list.</small></section><section class="panel stack"><h3>'+esc(t.title)+'</h3><p class="muted">'+esc(t.mainScripture)+'</p><button data-theme-id="'+esc(t.id)+'">Open study</button><h3>'+eList.length+' connections</h3><div class="stack" style="max-height:420px;overflow:auto">'+eList.map(e=>'<div class="note"><button data-node="'+esc(e.source===selected?e.target:e.source)+'">'+esc(themeBy[e.source===selected?e.target:e.source].title)+'</button><small style="display:block">Shared references: '+esc(e.sharedVerses.join('; ')||'None')+'</small><small>Books: '+esc(e.sharedBooks.join(', ')||'None')+' · Motifs: '+esc(e.sharedMotifs.join(', ')||'None')+'</small></div>').join('')+'</div></section></div>'}
function question(){const s=DATA.scriptures[Math.floor(Math.random()*DATA.scriptures.length)],matches=new Set(DATA.scriptures.filter(x=>x.ref===s.ref).map(x=>x.themeId)),others=DATA.themes.filter(t=>!matches.has(t.id)).map(t=>t.id).sort(()=>Math.random()-.5).slice(0,3);quiz={s,choices:[s.themeId,...others].sort(()=>Math.random()-.5),answer:null}}
function renderPractice(){if(!quiz)question();return header('Study practice','Recall which recorded study included a passage. These are archive associations, not exclusive theological meanings. Scores measure this activity only.')+'<section class="panel stack"><small>'+quizScore+' correct · '+quizAttempts+' attempted</small><h2>Which archived study included '+esc(quiz.s.ref)+'?</h2><div class="grid">'+quiz.choices.map(c=>'<button data-answer="'+esc(c)+'" '+(quiz.answer!==null?'disabled':'')+'>'+esc(themeBy[c].title)+'</button>').join('')+'</div>'+(quiz.answer!==null?'<p role="status">'+(quiz.answer===quiz.s.themeId?'Correct.':'The answer is '+esc(themeBy[quiz.s.themeId].title)+'.')+'</p><button id="nextQuestion">Next question</button>':'')+'</section>'}
let studioRef='John 4:14',studioText='';
function renderStudio(){return header('Word studio','Create a personal Scripture-reference or reflection card. Use text you have permission to share.')+'<div class="split"><section class="panel stack"><label for="studioRef">Reference</label><input id="studioRef" value="'+esc(studioRef)+'" maxlength="100"><label for="studioText">Your reflection (optional)</label><textarea id="studioText" maxlength="300">'+esc(studioText)+'</textarea><button id="exportCard" class="primary">Download PNG</button><p class="muted">Your content stays in this browser until you choose to download it.</p></section><section class="studio-preview"><span class="kicker" style="color:#e1be79">KINGSMEN · WELL OF CHRIST</span><p id="previewText">'+esc(studioText||'Return to the Word.')+'</p><strong id="previewRef">'+esc(studioRef)+'</strong></section></div>'}
function renderSaved(){const items=Object.keys(saved).map(id=>scriptureBy[id]).filter(Boolean);return header('Saved studies','Your bookmarks are stored on this device.')+(items.length?'<section class="panel stack">'+items.map(scriptureRow).join('')+'<button id="exportSaved">Export references</button></section>':empty('Save a passage in the Scripture library to begin.'))}
function render(){
  const views={week:renderWeek,themes:renderThemes,map:renderMap,scriptures:renderScriptures,practice:renderPractice,studio:renderStudio,saved:renderSaved,well:()=>renderWell(WELL,themeBy,wellChapter,esc)};
  const manual=view==='manual', home=view==='home';
  $('welcome-view').hidden=!home;
  $('manual-view').hidden=!manual;
  $('study-layout').hidden=manual||home;
  $('study-layout').classList.toggle('map-layout',view==='map');
  $('nav').hidden=view==='map';
  const section=activeSection(view);
  document.title=({home:'The Reading Room',manual:'Kingdom Manual',map:'Neural Map',kingsmen:'Kingsmen'})[section]+' · Well of Christ';
  updateSection(section);
  if(manual||home){$('main').replaceChildren();return}
  $('main').innerHTML=views[view]();
  if(view!=='map') $('study-tool').value=view;
  updateCount();bind();
}
function announce(msg){const el=$('announce');el.hidden=false;el.textContent=msg}
async function copy(value){try{await navigator.clipboard.writeText(value);announce('Copied to clipboard.');return true}catch{const fallback=$('copyFallback');if(fallback){fallback.hidden=false;fallback.value=value;fallback.focus();fallback.select()}else{announce('Clipboard unavailable. Select and copy the reference manually.')}return false}}
function download(name,blob){const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function exportCard(){const c=document.createElement('canvas');c.width=1080;c.height=1080;const ctx=c.getContext('2d');ctx.fillStyle='#183c35';ctx.fillRect(0,0,1080,1080);ctx.strokeStyle='#d3ac69';ctx.lineWidth=4;ctx.strokeRect(45,45,990,990);ctx.fillStyle='#e1be79';ctx.textAlign='center';ctx.font='24px system-ui';ctx.fillText('KINGSMEN · WELL OF CHRIST',540,155);ctx.fillStyle='#fff7e4';ctx.font='48px Georgia';const words=(studioText||'Return to the Word.').split(/\s+/),lines=[];let line='';for(const w of words){if(ctx.measureText(line+' '+w).width>860&&line){lines.push(line);line=w}else line+=(line?' ':'')+w}lines.push(line);ctx.font=lines.length>9?'34px Georgia':'44px Georgia';const gap=lines.length>9?44:58;lines.forEach((l,i)=>ctx.fillText(l,540,490-(lines.length-1)*gap/2+i*gap,860));ctx.font='32px Georgia';ctx.fillText(studioRef,540,885,860);c.toBlob(b=>{if(b)download('kingsmen-card.png',b)},'image/png')}
function bind(){if($('weekForm')){$('weekForm').onsubmit=e=>{e.preventDefault();saveWeek()};$('weekForm').oninput=()=>{capture();write('journal',journal)};$('weekSelect').onchange=e=>{capture();write('journal',journal);weekId=e.target.value;day=0;render()};$('share').onclick=async()=>{saveWeek();const n=entries()[day];if(!n.note){$('weekStatus').textContent='Write a reflection first.';$('note').focus();return}const value=['Dumelang bo Ntate.',week().title+' · '+full[day],n.ref,n.note,n.action].filter(Boolean).join('\n\n');const ok=await copy(value);$('weekStatus').textContent=ok?'Copied. Review before sharing.':'Copy the draft manually.'}}
if($('search'))$('search').oninput=e=>{query=e.target.value;const cursor=e.target.selectionStart;page=0;render();$('search').focus();$('search').setSelectionRange(cursor,cursor)};
if($('month'))$('month').onchange=e=>{month=e.target.value;page=0;render()};
if($('book'))$('book').onchange=e=>{book=e.target.value;page=0;render()};
if($('exact'))$('exact').onclick=()=>{exact=!exact;render();$('exact').focus()};
if($('nextQuestion'))$('nextQuestion').onclick=()=>{question();render()};
if($('studioRef')){$('studioRef').oninput=e=>{studioRef=e.target.value;$('previewRef').textContent=studioRef};$('studioText').oninput=e=>{studioText=e.target.value;$('previewText').textContent=studioText||'Return to the Word.'};$('exportCard').onclick=exportCard}
if($('exportSaved'))$('exportSaved').onclick=()=>download('kingsmen-references.txt',new Blob([Object.keys(saved).map(id=>scriptureBy[id]?.ref).filter(Boolean).join('\n')],{type:'text/plain'}));
}
// Lifecycle is controlled by the React shell, but this controller owns only the study DOM outlet.
export function startStudy(onSection) {
updateSection=onSection;
const controller=new AbortController();
const opts={signal:controller.signal};
$('main').addEventListener('change',e=>{if(e.target.id==='well-movement'){const i=Number(e.target.value);if(Number.isInteger(i)&&i>=0&&i<WELL.chapters.length){wellChapter=i;render();$('well-movement')?.focus({preventScroll:true})}}},opts);
$('study-tool').addEventListener('change',e=>show(e.target.value),opts);
let swipe;
$('main').addEventListener('touchstart',event=>{
  const stage=event.target.closest('[data-swipe]');
  if(!stage||event.touches.length!==1||event.target.closest('a,button,input,label,textarea,select,summary'))return;
  const p=event.touches[0];swipe={stage,x:p.clientX,y:p.clientY};
},{...opts,passive:true});
$('main').addEventListener('touchend',event=>{
  if(!swipe||!event.changedTouches.length)return;
  const {stage,x,y}=swipe,p=event.changedTouches[0];swipe=null;
  const dx=p.clientX-x,dy=p.clientY-y;
  if(Math.abs(dx)>=55&&Math.abs(dx)>Math.abs(dy)*1.5){
    stage.querySelector('[data-direction="'+(dx<0?'next':'previous')+'"]:not(:disabled)')?.click();
  }
},{...opts,passive:true});
$('main').addEventListener('touchcancel',()=>{swipe=null},opts);
$('theme').addEventListener('click',()=>{mode=mode==='dark'?'light':'dark';themeMode();write('theme',mode)},opts);
document.addEventListener('click',e=>{const b=e.target.closest('button,[data-node]');if(!b)return;const a=b.dataset;
if(a.wellChapter!==undefined){const i=Number(a.wellChapter);if(!Number.isInteger(i)||i<0||i>=WELL.chapters.length)return;wellChapter=i;const wasWell=view==='well';show('well');if(wasWell){$('wellJourney')?.scrollIntoView({block:'start'});(document.querySelector('#wellJourney [data-direction="'+a.direction+'"]:not(:disabled)')||$('well-movement'))?.focus({preventScroll:true})}return}
if(a.view){show(a.view);return}
if(a.day!==undefined){capture();write('journal',journal);day=Number(a.day);render();(document.querySelector('.rr-week-step [data-direction="'+a.direction+'"]:not(:disabled)')||document.querySelector('.rr-week-step .step-arrow:not(:disabled)'))?.focus({preventScroll:true});return}
if(a.week){weekId=a.week;day=0;show('week');return}
if(a.themeId){if(location.hash!=='#themes')history.pushState(null,'','#themes');view='themes';themeId=a.themeId;render();$('main').focus({preventScroll:true});window.scrollTo(0,0);return}
if(a.backThemes!==undefined){themeId='';render();return}
if(a.page){page=Number(a.page);render();$('main').focus({preventScroll:true});window.scrollTo(0,0);return}
if(a.node){selected=a.node;render();$('nodeSelect').focus();return}
if(a.save){if(saved[a.save])delete saved[a.save];else saved[a.save]=true;const ok=write('saved',saved);render();announce(ok?'Bookmark updated.':'Storage unavailable.');return}
if(a.copy){copy(a.copy);return}
if(a.answer!==undefined&&quiz.answer===null){quiz.answer=a.answer;quizAttempts++;if(a.answer===quiz.s.themeId)quizScore++;render()}
},opts);
document.addEventListener('keydown',e=>{const n=e.target.closest('[data-node]');if(n&&(e.key==='Enter'||e.key===' ')){e.preventDefault();n.dispatchEvent(new MouseEvent('click',{bubbles:true}))}},opts);
document.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(!link || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey)return;
  const hash=link.getAttribute('href').slice(1);
  const to=hash==='kingsmen'?'week':hash;
  if(!namedViews.has(to))return;
  event.preventDefault();show(to);
},opts);
window.addEventListener('hashchange',()=>{
  if(location.hash==='#wellJourney')return;
  show(route(),{historyEntry:false});
},opts);
themeMode();show(route(),{historyEntry:false,focus:false});
return ()=>controller.abort();
}
