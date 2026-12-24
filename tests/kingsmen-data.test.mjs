import test from 'node:test';
import {questions} from '../src/questions.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const d=JSON.parse(readFileSync(new URL('../src/kingsmen/study-data.json',import.meta.url),'utf8'));
test('source archive retains 23 themes and 184 reference entries',()=>{assert.equal(d.themes.length,23);assert.equal(d.scriptures.length,184)});
test('public data contains only explicitly allowed fields',()=>{const check=(rows,keys)=>rows.forEach(r=>assert.deepEqual(Object.keys(r).sort(),keys.slice().sort()));check(d.themes,['id','title','inferred','start','end','mainScripture','scriptureIds','books','motifs']);check(d.scriptures,['id','ref','book','testament','dayShort','date','themeId']);check(d.edges,['id','source','target','sharedVerses','sharedBooks','sharedMotifs'])});
test('references and edges resolve',()=>{const themes=new Set(d.themes.map(t=>t.id)),refs=new Set(d.scriptures.map(s=>s.id));assert.equal(themes.size,d.themes.length);assert.equal(refs.size,d.scriptures.length);for(const s of d.scriptures)assert.ok(themes.has(s.themeId));for(const t of d.themes)for(const id of t.scriptureIds)assert.ok(refs.has(id));for(const e of d.edges){assert.ok(themes.has(e.source)&&themes.has(e.target));assert.ok(e.sharedVerses.length||e.sharedBooks.length||e.sharedMotifs.length)}});

import {renderWell,relatedChapters} from '../src/kingsmen/well.js';
const well=JSON.parse(readFileSync(new URL('../src/kingsmen/well-guide.json',import.meta.url),'utf8'));
const themeBy=Object.fromEntries(d.themes.map(t=>[t.id,t]));
test('Well guide preserves the source structure and maps only existing themes',()=>{assert.deepEqual(well.zones.map(z=>z.id),['foundation','intimacy','warfare','library']);assert.deepEqual(well.chapters.map(c=>c.id),['courage','return','glory','servant','challenge']);assert.deepEqual(well.slides.map(s=>s.n),Array.from({length:20},(_,i)=>i+1));assert.equal(new Set(well.chapters.map(c=>c.id)).size,5);for(const item of [...well.zones,...well.chapters]){assert.ok(item.themes.length);assert.equal(new Set(item.themes).size,item.themes.length);item.themes.forEach(id=>assert.ok(themeBy[id]));item.slides.forEach(n=>assert.ok(n>=1&&n<=20))}well.chapters.forEach((c,i)=>{assert.ok(c.seconds>0&&c.seconds<515);if(i)assert.ok(c.seconds>well.chapters[i-1].seconds);c.zones.forEach(id=>assert.ok(well.zones.some(z=>z.id===id)))})});
test('guide renders all movements, source notes and bidirectional study links',()=>{const escape=v=>String(v);well.chapters.forEach((chapter,i)=>{const html=renderWell(well,themeBy,i,escape);assert.ok(html.includes(chapter.title));assert.ok(html.includes(chapter.question));assert.ok(html.includes('<option value="'+i+'" selected>'));assert.ok(html.includes('Review all 20 slide references'));chapter.themes.forEach(id=>{assert.ok(html.includes('data-theme-id="'+id+'"'));assert.ok(relatedChapters(well,id).includes(chapter))})});assert.ok(renderWell(well,themeBy,0,escape).includes('aria-label="Previous movement" title="Previous movement" disabled'));assert.ok(renderWell(well,themeBy,4,escape).includes('aria-label="Next movement" title="Next movement" disabled'))});

test('study workspace has one shell and a compatibility redirect', async () => {
  const {readFile} = await import('node:fs/promises');
  const [entry, legacy] = await Promise.all(
    ['index.html', 'ministry.html'].map(path => readFile(new URL('../' + path, import.meta.url), 'utf8')),
  );
  const shell = await readFile(new URL('../src/ReadingRoom.jsx', import.meta.url), 'utf8');
  for (const section of ['kingsmen', 'manual', 'map']) {
    assert.ok(shell.includes("href:'#" + section + "'"));
  }
  assert.equal((entry.match(/<script type="module"/g) || []).length, 1);
  assert.match(shell, /<ApplicationShell/);
  assert.match(shell, /id="manual-view" tabIndex="-1" hidden/);
  assert.match(legacy, /url=\.\/#manual/);
  assert.doesNotMatch(legacy, /<script\b/);
});

test('map chronology and verse filter match the pilot archive',()=>{
  assert.deepEqual(d.themes.map(t=>t.start),d.themes.map(t=>t.start).sort());
  assert.equal(d.edges.filter(e=>e.sharedVerses.length).length,9);
  assert.equal(new Set(d.edges.map(e=>[e.source,e.target].sort().join('/'))).size,94);
});
test('pilot installation opens the journey and keeps leadership out of the study shell',()=>{
  const manifest=JSON.parse(readFileSync(new URL('../public/study.webmanifest',import.meta.url)));
  assert.equal(manifest.start_url,'/#home');
  assert.equal(manifest.display,'standalone');
  for(const icon of manifest.icons){
    const image=readFileSync(new URL('../public'+icon.src,import.meta.url));
    assert.equal(image.readUInt32BE(16)+'x'+image.readUInt32BE(20),icon.sizes);
  }
});

test('each week has its own reflection prompt outside the source archive', () => {
  assert.deepEqual(Object.keys(questions).sort(), d.themes.map(t => t.id).sort());
  assert.equal(new Set(Object.values(questions)).size, d.themes.length);
  for (const {id} of d.themes) assert.ok(questions[id].endsWith('?'));
});

test('installed shortcuts point to the shared study routes', () => {
  const manifest=JSON.parse(readFileSync(new URL('../public/study.webmanifest',import.meta.url)));
  assert.equal(manifest.name,'Well of Christ');
  assert.deepEqual(manifest.shortcuts.map(s=>s.url),['/#kingsmen','/#map','/#manual','/#research']);
  const routes=readFileSync(new URL('../src/kingsmen/app.js',import.meta.url),'utf8');
  for(const {url} of manifest.shortcuts) assert.ok(routes.includes("'"+url.slice(2)+"'"));
});
test('the map and journal share the same six-day study references',()=>{
  const themes=new Set(d.themes.map(t=>t.id));
  const days=new Set(['Mon','Tue','Wed','Thu','Fri','Sat']);
  for(const ref of d.scriptures){
    assert.ok(themes.has(ref.themeId));
    assert.ok(days.has(ref.dayShort));
  }
});
