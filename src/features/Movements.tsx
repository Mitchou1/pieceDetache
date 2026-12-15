import {useState} from 'react'
import {ActivityTimeline,DataTable,DateRangePicker,FilterBar,PageHeader,ProductSearch,SlideOverPanel,StatCard,WarehouseSelector} from '../components'
import {useStore} from '../workspace'
import {types,stamp,day,label,find,type StockMovement} from '../domain/model'
import {sum} from '../domain/finance'
import {value} from '../domain/stock'
import {search} from '../domain/search'
import {money} from '../service'

export function Movements(){
  const {s,site,siteChange,filter}=useStore()
  const [q,set]=useState(''),[type,choose]=useState(filter),[seller,who]=useState(''),[doc,ref]=useState('')
  const [[start,end],range]=useState(['',''])
  const [selected,pick]=useState<StockMovement>()
  const products=new Map(search(s,q,site).map(({p})=>[p.id,p]))
  const rows=s.moves.filter(m=>(!site||site===m.site)&&products.has(m.product)&&(!type||m.type===type)&&
    (!start||day(m.at)>=start)&&(!end||day(m.at)<=end)&&m.user.includes(seller)&&m.doc.includes(doc)).reverse()
  const adjustments=rows.filter(m=>m.type==='INVENTORY_ADJUSTMENT')
  const fields:Record<string,(m:StockMovement)=>string|number>={
    Produit:m=>products.get(m.product)!.name,Référence:m=>products.get(m.product)!.ref,Type:m=>m.type,
    Quantité:m=>m.delta,Avant:m=>m.before,Après:m=>m.after,Dépôt:m=>label(s.sites,m.site),Utilisateur:m=>m.user,Document:m=>m.doc,Motif:m=>m.reason
  }
  return <main className="page"><PageHeader title="Mouvements de stock"/>
    <div className="stats"><StatCard name="Entrées" value={sum(rows,m=>Math.max(0,m.delta))}/><StatCard name="Sorties" value={sum(rows,m=>Math.max(0,-m.delta))}/>
      <StatCard name="Corrections" value={adjustments.length}/><StatCard name="Écart net" value={money(sum(adjustments,m=>value(m.delta,m.cost)))}/></div>
    <FilterBar><ProductSearch q={q} set={set}/><WarehouseSelector value={site} set={siteChange} all/>
      <select className="field" value={type} onChange={e=>choose(e.target.value)}><option value="">Tous les types</option>{types.map(t=><option key={t}>{t}</option>)}</select>
      <DateRangePicker start={start} end={end} set={(a,b)=>range([a,b])}/>
      <input className="field" placeholder="Utilisateur" value={seller} onChange={e=>who(e.target.value)}/><input className="field" placeholder="Document" value={doc} onChange={e=>ref(e.target.value)}/>
    </FilterBar>
    <DataTable rows={rows} columns={[{name:'Date et heure',cell:m=><button className="link" onClick={()=>pick(m)}>{stamp(m.at)}</button>,sort:m=>m.at},...Object.entries(fields).map(([name,cell])=>({name,cell,sort:cell}))]}/>
    {selected&&<SlideOverPanel title={'Document '+selected.doc} close={()=>pick(undefined)}>
      <ActivityTimeline items={s.moves.filter(m=>m.doc===selected.doc).map(m=>[stamp(m.at),m.type,find(s.products,m.product).ref,label(s.sites,m.site),m.before+' → '+m.after,m.reason,m.user,m.op].join(' · '))}/>
    </SlideOverPanel>}
  </main>
}
