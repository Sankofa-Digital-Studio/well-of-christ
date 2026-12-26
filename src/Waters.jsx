import data from './kingsmen/study-data.json'

// Project each archived week into the sky. Lines join only recorded pairs.
const nodes = data.themes.map(({id},i)=>{
  const a=i*2.4
  const r=Math.sqrt((i+3)/26)
  return [id,{x:342+Math.cos(a)*r*272,y:154+Math.sin(a)*r*126}]
})
const position=Object.fromEntries(nodes)
const noise=i=>Math.abs(Math.sin(i*95.21+4.98)*451.95)%1
function ridge(k){
  return 'M0 420 '+Array.from({length:181},(_,i)=>{
    const x=i*4
    const y=273+11*k-(.29+.06*k)*Math.abs(x-340)*(1+.19*Math.sin(x/26+k))+(Math.sin(i/4+k)*5+noise(i+k)*7)
    return 'L'+x+' '+y.toFixed(1)
  }).join(' ')+' L720 420Z'
}
export default function Waters({selected,rain=false}){
 return <svg viewBox="0 0 720 420" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
 <defs>
 <linearGradient id="dawn" x2="0" y2="1"><stop stopColor="#07192c"/><stop offset=".36" stopColor="#174866"/><stop offset=".54" stopColor="#5a8492"/><stop offset=".69" stopColor="#f2ba80"/><stop offset="1" stopColor="#0f2e45"/></linearGradient>
 <radialGradient id="sun"><stop stopColor="#fffbe0"/><stop offset=".28" stopColor="#ffdc93" stopOpacity=".76"/><stop offset="1" stopColor="#fca55c" stopOpacity="0"/></radialGradient>
 <linearGradient id="water" x2="0" y2="1"><stop stopColor="#588394"/><stop offset=".35" stopColor="#1e4e65"/><stop offset="1" stopColor="#081b2e"/></linearGradient>
 <radialGradient id="light"><stop stopColor="#fff"/><stop offset=".2" stopColor="#a7fff6"/><stop offset="1" stopColor="#67d5ef" stopOpacity="0"/></radialGradient>
 </defs>
 <path fill="url(#dawn)" d="M0 0H720V420H0Z"/>
 <ellipse cx="341" cy="262" rx="235" ry="133" fill="url(#sun)"/>
 {Array.from({length:330},(_,i)=><circle key={i} cx={noise(i)*720} cy={noise(i+74)*242} r={noise(i+19)*1.15} fill="white" opacity={.24+noise(i+42)*.56}/>)}
 {rain?Array.from({length:138},(_,i)=><path key={i} stroke="#aad8e3" opacity=".35" d={'M'+noise(i)*720+' '+noise(i+42)*255+'l-4 14'}/>):<>
 {data.edges.map(e=>{
   const a=position[e.source],b=position[e.target],lit=e.source===selected||e.target===selected
   return <line key={e.id} x1={a.x} x2={b.x} y1={a.y} y2={b.y} opacity={lit?.78:.19} stroke={lit?'#ffe3ac':'#a1f3ff'} strokeWidth={lit?1.2:.8}/>
 })}
 {nodes.map(([id,p])=><g key={id} transform={'translate('+p.x+' '+p.y+')'}><circle r="11" fill="url(#light)"/><circle r={id===selected?5:2.6} fill={id===selected?'#ffd580':'#edfffa'}/>{id===selected&&<circle r="10" stroke="#ffda84" fill="none"/>}</g>)}
 </>}
 <circle cx="341" cy="256" r="22" fill="#fff5c7"/>
 {['#526878','#33536c','#1a3c54','#0d273f','#091e31'].map((fill,i)=><path key={i} fill={fill} d={ridge(i)} opacity=".92"/>)}
 <path d="M0 275H720V420H0Z" fill="url(#water)"/>
 {Array.from({length:510},(_,i)=>{
   const d=noise(i+83),x=noise(i)*720
   return <path key={i} stroke={Math.abs(x-341)<60?'#ffda94':'#9ccbd3'} strokeWidth={.5+d} opacity={noise(i+4)*.48} d={'M'+x+' '+(275+d*145)+'h'+(noise(i+9)*54+4)}/>
 })}
 {Array.from({length:93},(_,i)=><path key={i} d={'M'+(306+noise(i)*54)+' '+(275+i*1.54)+'h'+(1+noise(i+34)*53)} stroke="#ffdb98" strokeWidth={1+noise(i)*2} opacity={.92-i*.009}/>)}
 </svg>
}
