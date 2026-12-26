import Breadcrumbs from './sankofa/Breadcrumbs'
export default function PathTrail({label,detail,href,onParent}){
 const items=[{label:'Journey',href:'#home'},{label,href}]
 if(detail)items.push({label:detail})
 return <Breadcrumbs items={items} className="pathTrail" ariaLabel="Study path"
 onNavigate={onParent?item=>{if(item.href==='#home')location.hash='home';else onParent()}:undefined}/>
}
