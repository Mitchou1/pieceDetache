import {normalize,locationText} from './catalog'
import {label,type State,type Product} from './model'
import {balance} from './stock'
function near(a:string,b:string){
  if(a.length<5||/\d/.test(a+b)||Math.abs(a.length-b.length)>1)return false
  if(a.length>b.length)return near(b,a)
  let i=0
  while(i<a.length&&a[i]===b[i])i++
  return a.slice(i+Number(a.length===b.length))===b.slice(i+1)
}
export function search(s:State,text:string,site='',pool=s.products){
  const raw=normalize(text)
  const q=normalize(s.settings.aliases[site+'/'+raw]||text)
  function score(p:Product){
    if(!q)return 0
    const keys=[p.ref,p.barcode,p.manufacturer,...p.references.map(r=>r.value),...p.offers.map(o=>o.ref)]
    const terms=[...keys,p.name,...p.aliases.split(','),label(s.brands,p.brand),label(s.categories,p.category),label(s.categories,p.sub),
      ...p.vehicles.flatMap(v=>[v.make,v.model,v.engine,v.code,v.make+v.model]),
      ...s.sites.filter(w=>!site||w.id===site).map(w=>locationText(balance(s,w.id,p.id).location))].map(normalize)
    if(terms.includes(raw))return 0
    if(terms.includes(q))return .5
    if(terms.some(t=>t.includes(q)))return 1
    if([p.name,...p.name.split(' ')].some(n=>near(q,normalize(n))))return 2
    return 3
  }
  return pool.map(p=>({p,rank:score(p)})).filter(r=>r.rank<3).sort((a,b)=>a.rank-b.rank)
}
