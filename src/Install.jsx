import {useState,useEffect,useRef} from 'react'
import {Download,Check,X,WifiOff} from 'lucide-react'
let promptEvent
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptEvent=e})
export default function Install(){
 const dialog=useRef(null)
 const [update,setUpdate]=useState(false)
 const [installed,setInstalled]=useState(()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)
 const [offline,setOffline]=useState(!navigator.onLine),[ready,setReady]=useState(null)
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

 return <>
 <button className="smallAction" aria-label="Install and offline access" onClick={()=>dialog.current.showModal()}>
 {offline?<WifiOff/>:installed?<Check/>:<Download/>}<span>{offline?'Offline':installed?'Installed':'Install app'}</span></button>
 {update&&<button onClick={async()=>{
   const reg=await navigator.serviceWorker.getRegistration()
   if(reg?.waiting){navigator.serviceWorker.addEventListener('controllerchange',()=>location.reload(),{once:true});reg.waiting.postMessage('apply-update')}
 }}>Update study</button>}
 <dialog className="installGuide" ref={dialog}>
 <button className="smallAction" aria-label="Close" onClick={()=>dialog.current.close()}><X/></button>
 <h2>{installed?'Well of Christ':'Install Well of Christ'}</h2>
 <p role="status">{ready?'Public study available offline':ready===null&&!offline?'Checking offline access':'Offline copy unavailable'}</p>
 {!installed&&<><p><b>iPhone or iPad</b> · In Safari, tap Share, then Add to Home Screen.</p>
 <p><b>Android or desktop</b> · Choose Install app or Add to Home screen from the browser menu.</p>
 {promptEvent&&<button onClick={async()=>{await promptEvent.prompt();promptEvent=null;dialog.current.close()}}>Install now</button>}</>}
 <p>The public study downloads for offline use. Only Atlas journal entries are encrypted. Lesson and weekly drafts and bookmarks are visible to others using this browser.</p>
 </dialog></>
}
