// Lecture seule sur la même origine que la démo. Aucun envoi réseau.
export async function snapshot() {
  const db=await new Promise((resolve,reject)=>{
    const req=indexedDB.open('partflow-local')
    req.onupgradeneeded=()=>req.transaction.abort()
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>resolve(req.result)
  })
  try {
    const state=await new Promise((resolve,reject)=>{
      const req=db.transaction('companies','readonly').objectStore('companies').get('demo-tn')
      req.onerror=()=>reject(req.error)
      req.onsuccess=()=>resolve(req.result)
    })
    if (!state) throw Error('Base vide')
    return {format:'partflow/1',version:db.version,revision:state.revision,state}
  } finally { db.close() }
}
export function preview({format,version,revision,state:s}) {
  if(format!=='partflow/1'||![1,2].includes(version)||!s?.revision||s.revision!==revision) throw Error('Format incompatible')
  const errors=[],refs=new Set(),balances=new Map()
  for(const rows of [s.products,s.sites,s.moves,s.sales,s.commerce?.documents??[],s.commerce?.entries??[]]){
    const ids=new Set()
    for(const row of rows){
      if(!row.id||ids.has(row.id)||row.company!==s.company)errors.push('Identité '+row.id)
      ids.add(row.id)
    }
  }
  for(const p of s.products){
    const ref=p.ref.toUpperCase().replace(/[\s-]/g,'')
    if(!ref||refs.has(ref))errors.push('Référence '+ref)
    refs.add(ref)
  }
  for(const m of s.moves){
    const key=m.site+'/'+m.product
    if((balances.get(key)??0)!==m.before||m.before+m.delta!==m.after||!s.stock[key])errors.push('Mouvement '+m.id)
    balances.set(key,m.after)
  }
  for(const [key,row] of Object.entries(s.stock)){
    if((balances.get(key)??0)!==row.qty||row.reserved<0||row.reserved>row.qty)errors.push('Stock '+key)
  }
  for(const sale of s.sales){
    if(sale.total!==sale.lines.reduce((n,l)=>n+l.total,0))errors.push('Ticket '+sale.id)
  }
  for(const d of s.commerce?.documents??[]){
    if(d.total!==d.lines.reduce((n,l)=>n+l.total,0))errors.push('Document '+d.id)
  }
  return {revision,products:refs.size,tickets:s.sales.length,movements:s.moves.length,errors}
}
