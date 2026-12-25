import {useRef, useState, useEffect} from 'react'
import {RotateCcw, Compass, Plus, Minus} from 'lucide-react'

// The two orbits separate labels. Only the archive edges encode relationships.
const inner=[0,2,4,7,8,14,20,22]
const order=[...inner,...Array.from({length:23},(_,i)=>i).filter(i=>!inner.includes(i))]
const stars=Array.from({length:410},(_,i)=><circle key={i} cx={Math.sin(12.31*i)*425+420} cy={Math.cos(331.37*i)*330+300} r={i%13===0?1.35:.68} opacity={.12+i%6*.09}/>)
const degrees=Math.PI/180
function Foundation({onChoose,small}){
 const radius=small?148:84
 return <g className="origin" role="button" aria-label="Knowing God and Seeking His Face, return to the 2026 theme" tabIndex="0"
 onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();onChoose()}}} onClick={onChoose}>
 <circle pointerEvents="none" r={radius*1.55} fill="url(#aura)"/>
 <circle r={radius+7} fill="none" stroke="#f6c676" strokeDasharray="1 5"/>
 <circle r={radius} stroke="#ffe0a1" strokeWidth={small?3:1.6} fill="url(#core)"/>
 <circle r={radius-6} fill="none" stroke="#efbc67" opacity=".55"/>
 <g pointerEvents="none" textAnchor="middle" transform={'scale('+(small?1.79:1)+')'}>
 <path d="M0 -66V-48M-6 -60H6" stroke="#ffda8c" strokeWidth="2.3" strokeLinecap="round"/>
 <text y="-29" fill="#ffda8c" style={{font:'bold 13px system-ui',letterSpacing:'2px'}}>2026</text>
 <text fill="#fff3d8" style={{font:'bold 20px Georgia'}}>
 <tspan x="0" y="-5">Knowing God</tspan>
 <tspan x="0" y="18" fontStyle="italic">and Seeking</tspan>
 <tspan x="0" y="41" fontStyle="italic">His Face</tspan></text>
 </g></g>
}
export default function Cosmos({current,choose,edges,until,flat,names,filtered}){
 const [yaw,setYaw]=useState(0),[pitch,setPitch]=useState(0),[zoom,setZoom]=useState(1)
 const [small,setSmall]=useState(()=>window.innerWidth<650)
 const [hover,setHover]=useState(-1)
 const drag=useRef(null),moved=useRef(false)
 useEffect(()=>{
   const mq=window.matchMedia('(max-width:649px)')
   function resize(){setSmall(mq.matches)}
   mq.addEventListener('change',resize)
   return ()=>mq.removeEventListener('change',resize)
 },[])
 const H=small?840:532
 const factor=small?1.53:1
 const active=hover>=0?hover:current
 const near=new Set(edges.flatMap(e=>e.a===active?[e.b]:e.b===active?[e.a]:[]))
 const nodes=names.map((name,i)=>{
   const k=order.indexOf(i),inside=k<8
   // Rotate the rings in depth while reserving the centre for the annual theme.
   const a=degrees*(inside?k*45-90:(k-8)*24-76)+yaw
   const rx=inside?(small?234:215):350,ry=inside?(small?219:138):(small?357:216)
   const tilt=flat?0:.24+pitch
   const depth=Math.sin(a)*Math.sin(tilt)*ry
   const scale=zoom*1500/(1500-depth)
   const x=Math.cos(a)*rx*scale,y=Math.sin(a)*ry*Math.cos(tilt)*scale
   const clearance=Math.max(1,(small?207:117)/Math.hypot(x,y))
   return {i,name,x:x*clearance,y:y*clearance,depth,scale,inside}
 })
 const visible=nodes.slice(0,until+1)
 const placed=[{x:0,y:0,w:small?315:190,h:small?315:190}]
 const labels=[]
 const rank=n=>n.i===active?10:near.has(n.i)?5:n.inside?3:0
 for(const n of [...visible].sort((a,b)=>rank(b)-rank(a)||b.depth-a.depth)){
   if(labels.length>=(small?6:15)||Math.abs(n.x)>402||Math.abs(n.y)>H/2-6)continue
   const size=small?29:15
   const w=n.name.length*size*.58+20,h=size+8
   const x=Math.max(-412+w/2,Math.min(412-w/2,n.x))
   for(const sign of [n.y>0?1:-1,n.y>0?-1:1]){
     const y=n.y+sign*(small?49:28)
     if(Math.abs(y)>H/2-h/2||placed.some(l=>Math.abs(x-l.x)<(w+l.w)/2&&Math.abs(y-l.y)<(h+l.h)/2)||visible.some(o=>o!==n&&Math.abs(o.x-x)<w/2+10&&Math.abs(o.y-y)<h/2+(o.i===active?36:13)))continue
     placed.push({x,y,w,h});labels.push({...n,x,y,size});break
   }
 }
 const pick=i=>{if(!moved.current){setHover(-1);choose(i)}}
 const home=()=>{setZoom(1);setYaw(0);setPitch(0);setHover(-1)}
 return <div className="sky">
 <svg viewBox={'0 0 840 '+H} role="group" aria-label="2026 theme and weekly studies" onPointerDown={e=>{
   moved.current=false
   if(!flat)drag.current={x:e.clientX,y:e.clientY,yaw,pitch}
 }} onPointerMove={e=>{
   const d=drag.current
   if(!d)return
   const dx=e.clientX-d.x,dy=e.clientY-d.y
   if(!moved.current&&Math.hypot(dx,dy)<6)return
   moved.current=true;e.currentTarget.setPointerCapture(e.pointerId);setHover(-1)
   setYaw(d.yaw+dx*.009);setPitch(Math.max(-.69,Math.min(.21,d.pitch-dy*.006)))
 }} onPointerLeave={()=>{setHover(-1);drag.current=null}} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
 <defs>
 <radialGradient id="aura"><stop stopColor="#ffc46b" stopOpacity=".84"/><stop offset=".35" stopColor="#f9bc5d" stopOpacity=".33"/><stop offset="1" stopColor="#e7b45c" stopOpacity="0"/></radialGradient>
 <radialGradient id="core"><stop stopColor="#9a682f"/><stop offset="1" stopColor="#462e17"/></radialGradient>
 {['#60dece','#ffcb75'].map((c,i)=><g key={c}>
 <radialGradient id={'h'+i}><stop stopColor={c} stopOpacity=".82"/><stop offset="1" stopColor={c} stopOpacity="0"/></radialGradient>
 <radialGradient id={'p'+i} cx=".33" cy=".3" r=".75"><stop stopColor="white"/><stop offset=".5" stopColor={c}/><stop offset="1" stopColor={i?'#af5a13':'#157183'}/></radialGradient></g>)}
 </defs>
 <g fill="#9eceea" pointerEvents="none">{stars}</g>
 <g transform={'translate(420 '+H/2+')'}>
 <g fill="none" stroke="#83c7de" opacity=".24" pointerEvents="none">
 {nodes.filter(n=>n.i===0||n.i===1).map(n=><ellipse key={n.i} rx={(n.inside?(small?234:215):350)*zoom} ry={(n.inside?(small?219:138):(small?357:216))*zoom} strokeDasharray="2 6"/>)}
 </g>
 <g className="annualBranches" stroke="#ffcf80" pointerEvents="none">
 {visible.map(n=><line key={n.i} x1="0" y1="0" x2={n.x} y2={n.y} strokeWidth={(active===n.i?3:1.45)*factor} opacity={active===n.i?1:active<0&&!filtered ? .65 : .24}/>)}
 </g>
 {edges.filter(e=>active<0?filtered:[e.a,e.b].includes(active)).map(e=>{
    const a=nodes[e.a],b=nodes[e.b],hot=[e.a,e.b].includes(active)
    const mid=(a.x*b.y-a.y*b.x)>0?1:-1
    const bend=(Math.hypot(a.x+b.x,a.y+b.y)<230?.39:.12)*mid
    return <path key={e.id} d={'M'+a.x+' '+a.y+' Q'+((a.x+b.x)/2+(a.y-b.y)*bend)+' '+((a.y+b.y)/2+(b.x-a.x)*bend)+' '+b.x+' '+b.y} fill="none" stroke={e.kind===1?'#7df8e5':'#99b9ff'} strokeWidth={(hot?2:e.kind===1?1.55:.95)*factor} strokeDasharray={e.kind===3?'2 6':e.kind===2?'9 4':undefined} opacity={hot?.97:active>=0?.085:e.kind===1?.84:e.kind===2?.4:.19}/>
 })}
 {visible.sort((a,b)=>a.depth-b.depth).map(n=>{
   const {i,scale}=n,chosen=i===current,c=chosen?1:0
   const r=(chosen?13:9)*Math.max(.78,Math.min(1.32,scale))*factor
   return <g className="point" key={i} transform={'translate('+n.x+' '+n.y+')'} role="button" aria-label={'Week '+(i+1)+', '+n.name} aria-pressed={chosen} tabIndex="0"
   onPointerMove={e=>{if(e.pointerType==='mouse'&&!drag.current)setHover(i)}} onPointerLeave={()=>setHover(-1)}
   onFocus={()=>setHover(i)} onBlur={()=>setHover(-1)} onClick={()=>pick(i)} onKeyDown={e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();choose(i)}}}>
   <circle r={small?41:21} fill="transparent"/>
   <g pointerEvents="none" opacity={active<0||active===i||near.has(i)?1:.45}>
   <circle r={r*3.4} fill={'url(#h'+c+')'} opacity=".56"/>
   <circle r={r+4} stroke={chosen?'#ffd791':'#7ce6dc'} fill="none" opacity=".65"/>
   <circle r={r} fill={'url(#p'+c+')'} stroke={chosen?'#ffdda0':'#99fff3'}/>
   {chosen&&<circle stroke="#fcd693" fill="none" r={r+10} strokeDasharray="2 3"/>}
   </g></g>
 })}
 {labels.map(n=><text key={n.i} x={n.x} y={n.y+n.size*.32} textAnchor="middle" fontSize={n.size} fontWeight={n.i===active?700:500} fill={n.i===active?'#ffdc9b':active<0||near.has(n.i)?'#ebf6ff':'#99b2c4'} stroke="#081827" strokeWidth="5" paintOrder="stroke" onClick={()=>pick(n.i)}>{n.name}</text>)}
 <Foundation small={small} onChoose={()=>{home();choose(-1)}}/>
 </g></svg>
 <div className="skybuttons">{!flat&&<button aria-label="Rotate map" onClick={()=>setYaw(yaw+.25)}><Compass/></button>}<button aria-label="Zoom in" disabled={zoom>=1.55} onClick={()=>setZoom(zoom+.2)}><Plus/></button><button aria-label="Zoom out" disabled={zoom<=.81} onClick={()=>setZoom(zoom-.2)}><Minus/></button><button aria-label="Reset map" onClick={home}><RotateCcw/></button></div>
 </div>
}
