import {useState} from 'react'
import {Modal} from '../ui'
import {useStore} from '../workspace'
import {PageHeader,DataTable,QuantityInput,StatCard,WarehouseSelector,StatusBadge,SlideOverPanel,ActivityTimeline} from '../components'
import {reasons,find,stamp,now,type LostDemand} from '../domain/model'
import {cost,net,sum} from '../domain/finance'
import {demand,relevant} from '../domain/operations'
import {available,balance} from '../domain/stock'
import {money} from '../service'
import {Select} from './ProductForm'

export function QuickDemand({id,text,close}:{id:string;text:string;close:()=>void}){
  const {s,site,run,busy}=useStore()
  const [d,edit]=useState({site:site||s.sites[0].id,product:id,name:id?find(s.products,id).name:text,qty:1,
    vehicle:'',reason:reasons[id?0:1],alternative:'',result:'Ouverte'})
  return <Modal title="Demande non satisfaite" close={close}>
    <form className="grid gap-3" onSubmit={async e=>{
      e.preventDefault()
      if(await run('Demande enregistrée',draft=>demand(draft,d)))close()
    }}>
      <WarehouseSelector value={d.site} set={site=>edit({...d,site})}/>
      <Select rows={s.products} empty="Référence inconnue" v={d.product} set={product=>edit({...d,product,name:product?find(s.products,product).name:d.name,reason:reasons[product?0:1]})}/>
      <input autoFocus className="field" placeholder="Désignation ou référence" required value={d.name} onChange={e=>edit({...d,name:e.target.value})}/>
      <label className="row">Quantité<QuantityInput n={d.qty} min="1" set={qty=>edit({...d,qty})}/></label>
      <select className="field" value={d.reason} onChange={e=>edit({...d,reason:e.target.value})}>{reasons.map(r=><option key={r}>{r}</option>)}</select>
      <input className="field" placeholder="Véhicule" value={d.vehicle} onChange={e=>edit({...d,vehicle:e.target.value})}/>
      <input className="field" placeholder="Alternative proposée" value={d.alternative} onChange={e=>edit({...d,alternative:e.target.value})}/>
      <select className="field" value={d.result} onChange={e=>edit({...d,result:e.target.value})}>{['Ouverte','Récupérée','Perdue'].map(v=><option key={v}>{v}</option>)}</select>
      <button className="primary" disabled={busy}>Enregistrer</button>
    </form>
  </Modal>
}
function estimate(s:ReturnType<typeof useStore>['s'],d:LostDemand){
  if(!d.product||d.result!=='Ouverte')return 0
  const p=find(s.products,d.product)
  return d.qty*(net(p.price,p.vat)-cost(p))
}
export function Demands(){
  const {s,site,lost,run}=useStore()
  const [id,select]=useState(''),[note,write]=useState(''),[reason,choose]=useState('')
  const d=id?find(s.demands,id):null
  const rows=s.demands.filter(r=>(!site||site===r.site)&&(!reason||reason===r.reason)).reverse()
  const names=new Map<string,number>()
  for(const r of rows)names.set(r.name,(names.get(r.name)||0)+r.qty)
  return <main className="page">
    <PageHeader title="Demandes non satisfaites" subtitle="Opportunités estimées, hors chiffre d’affaires"><button className="primary" onClick={()=>lost()}>+ Demande</button></PageHeader>
    <div className="stats">
      <StatCard name="Demandes" value={rows.length}/><StatCard name="Quantités" value={sum(rows,r=>r.qty)}/>
      <StatCard name="Références absentes" value={new Set(rows.filter(r=>!r.product).map(r=>r.name)).size}/>
      <StatCard name="Récupérées" value={rows.filter(r=>r.result==='Récupérée').length}/>
      <StatCard name="Marge potentielle connue" value={money(sum(rows,r=>estimate(s,r)))}/>
    </div>
    <div className="formgrid">
      <div className="card p-4"><h2>Les plus demandés</h2>{[...names].sort((a,b)=>b[1]-a[1]).slice(0,5).map(([name,n])=><p className="row py-1" key={name}>{name}<b>{n}</b></p>)}</div>
      <div className="card p-4"><h2>Répartition par motif</h2>{reasons.map(r=><button className="row w-full py-1" key={r} onClick={()=>choose(reason===r?'':r)}><span className={reason===r?'text-accent':''}>{r}</span>{s.demands.filter(d=>(!site||site===d.site)&&d.reason===r).length}</button>)}</div>
    </div>
    <DataTable rows={rows} columns={[
      {name:'Date',cell:d=>stamp(d.at)},{name:'Demande',cell:d=><button className="link" onClick={()=>select(d.id)}>{d.name}</button>},
      {name:'Qté',cell:d=>d.qty},{name:'Motif',cell:d=>d.reason},{name:'Vendeur',cell:d=>d.user},
      {name:'Réapprovisionnement',cell:d=>relevant(d)&&available(balance(s,d.site,d.product))<d.qty?'À examiner':'—'},
      {name:'Résultat',cell:d=><StatusBadge>{d.result}</StatusBadge>}
    ]}/>
    {d&&<SlideOverPanel title={d.name} close={()=>select('')}>
      <p>{d.vehicle} · {d.alternative} · {d.reason}</p>
      <ActivityTimeline items={d.follow}/>
      <input className="field" placeholder="Nouvelle relance" value={note} onChange={e=>write(e.target.value)}/>
      <button className="primary" disabled={!note.trim()} onClick={async()=>{
        if(await run('Relance enregistrée',draft=>{find(draft.demands,id).follow.push(stamp(now())+' · '+note)}))write('')
      }}>Ajouter une relance</button>
      {['Récupérée','Perdue','Ouverte'].map(v=><button key={v} className="secondary" onClick={()=>run('Résultat enregistré',draft=>{find(draft.demands,id).result=v})}>{v}</button>)}
    </SlideOverPanel>}
  </main>
}
