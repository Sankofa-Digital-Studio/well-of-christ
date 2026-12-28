import {useEffect,useRef,useState} from 'react'
import {LockKeyhole, Feather} from 'lucide-react'
import {questions} from './questions'

const slot='woc:atlas:v1'
const utf8=new TextEncoder()
const bytes=n=>crypto.getRandomValues(new Uint8Array(n))
const encode=a=>btoa(Array.from(new Uint8Array(a),b=>String.fromCharCode(b)).join(''))
const decode=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
function stored(){
 try{return localStorage.getItem(slot)}catch{return undefined}
}
async function unlock(secret,raw){
 const record=raw===null?null:JSON.parse(raw)
 if (raw!==null && (!record || !['salt','iv','data'].every(field=>typeof record[field]==='string' && record[field]))) {
   throw Error('Unreadable journal')
 }
 const salt=record?decode(record.salt):bytes(16)
 const base=await crypto.subtle.importKey('raw',utf8.encode(secret),'PBKDF2',false,['deriveKey'])
 const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
 const notes=record?JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(record.iv)},key,decode(record.data)))):[]
 return {key,salt,notes,raw}
}
async function save(vault,notes){
 const iv=bytes(12)
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},vault.key,utf8.encode(JSON.stringify(notes)))
 const raw=JSON.stringify({salt:encode(vault.salt),iv:encode(iv),data:encode(data)})
 if(stored()!==vault.raw)throw Error('changed')
 localStorage.setItem(slot,raw)
 return {...vault,notes,raw}
}

export default function Research({state,dayLabel,passage}){
 const [vault,setVault]=useState(null),[status,setStatus]=useState(''),[busy,setBusy]=useState(false)
 const serial=useRef(0)
 const {week,day}=state
 const raw=stored()
 function lock(){
   serial.current++
   setBusy(false);setVault(null);setStatus('')
 }
 useEffect(()=>{
   const hidden=()=>{if(document.hidden)lock()}
   let timeout
   const reset=()=>{clearTimeout(timeout);timeout=setTimeout(lock,300000)}
   reset()
   document.addEventListener('visibilitychange',hidden)
   window.addEventListener('pagehide',lock)
   window.addEventListener('pointerdown',reset)
   window.addEventListener('keydown',reset)
   return ()=>{clearTimeout(timeout);document.removeEventListener('visibilitychange',hidden);window.removeEventListener('pagehide',lock);window.removeEventListener('pointerdown',reset);window.removeEventListener('keydown',reset)}
 },[])
 async function submit(e){
   e.preventDefault()
   const form=e.currentTarget, fields=new FormData(form),attempt=serial.current
   setStatus('');setBusy(true)
   try{
     let next
     if(!vault){
       const password=fields.get('pass')
       if(raw===null&&password!==fields.get('confirm')){setStatus('Passphrases must match.');return}
       form.reset()
       next=await unlock(password,raw)
       if(attempt!==serial.current)return
       if(raw===null)next=await save(next,[])
     }else{
       const text=fields.get('text').trim()
       if(!text){setStatus('Write a thought or question first.');return}
       const entry={text,kind:fields.get('kind'),date:new Date().toISOString(),title:week.title,day,weekId:week.id,passage}
       next=await save(vault,[entry,...vault.notes])
       if(attempt!==serial.current)return
       form.reset();setStatus('Saved in Atlas on this device.')
     }
     if(attempt===serial.current)setVault(next)
   }catch(err){
     if(attempt===serial.current)setStatus(err.message==='changed'?'Atlas changed in another tab. Lock and reopen before saving.':vault?'Unable to save. Keep this page open.':'Unable to open Atlas. Check the passphrase and browser storage.')
   }finally{if(attempt===serial.current)setBusy(false)}
 }
 return <div className="readingGrid privateSpace">
 <section className="sheet">
 <div className="overline"><LockKeyhole/>Private · This device only</div>
 <h1>Atlas Research</h1>
 {raw===undefined||!crypto.subtle?<p>Atlas requires secure browser storage. No entries can be saved here.</p>:
 <form onSubmit={submit}>
 {vault?<><label>Entry type<select name="kind"><option>Reflection</option><option>Question</option><option>Prayer</option><option>Study note</option></select></label>
 <label>{passage||dayLabel}<textarea required name="text" rows="6" maxLength="6000" placeholder="What do you want to remember or explore?"/></label>
 <p>Save before leaving. Atlas locks when you leave, hide this page or pause for five minutes. Unsaved text is discarded.</p>
 <div><button className="action" disabled={busy}>Save entry</button> <button type="button" onClick={lock}>Lock Atlas</button></div></>:
 <><p>{raw!==null?'Unlock your journal to read your entries or add a question.':'Keep a journal of your questions, prayers and discoveries. Choose a passphrase to encrypt your entries in this browser.'}</p>
 <label>Passphrase<input name="pass" type="password" minLength="12" placeholder="At least 12 characters" autoComplete="off" required/></label>
 {raw===null&&<label>Confirm passphrase<input name="confirm" type="password" minLength="12" autoComplete="off" required/></label>}
 <p>Only this browser on this address can open these entries. Clearing site data or forgetting your passphrase loses access. Use sample entries during the pilot.</p>
 <button className="action" disabled={busy}>{busy?'Please wait…':raw!==null?'Unlock Atlas':'Create private journal'}</button></>}
 <p role="status">{status}</p>
 </form>}
 </section>
 <section className="sheet"><div className="overline"><Feather/>{dayLabel} · For reflection</div>
 <h2>{week.title}</h2><p className="meditate">{questions[week.id]||'What do you want to study next?'}</p>
 <a className="inlineLink" href="#map">Study the connections</a>
 {vault&&<><h3>My entries</h3>{!vault.notes.length&&<p>Your first entry will appear here.</p>}{vault.notes.map((note,i)=><article key={i}><small>{note.kind} · {new Date(note.date).toLocaleDateString('en-GB')}</small><p>{note.text}</p><button data-week={note.weekId} data-start-day={note.day}>{note.title} · {note.passage||'Return to study'}</button></article>)}</>}
 </section>
 </div>
}
