import {useState} from 'react'
import {PageHeader,ProductSearch,QuantityInput,WarehouseSelector,StatusBadge,DataTable,SlideOverPanel} from '../components'
import {useStore} from '../workspace'
import {find,label} from '../domain/model'
import {balance,available} from '../domain/stock'
import {sum} from '../domain/finance'
import {transfer,dispatch,receive,returnTransit} from '../domain/operations'
import {search} from '../domain/search'
export function Transfers(){
  const {s,site,filter,run,busy}=useStore()
  const [from,pick]=useState(site||s.sites[0].id),[to,target]=useState(s.sites.find(w=>w.id!==from)!.id)
  const [q,set]=useState(''),[items,edit]=useState<Record<string,number>>(filter?{[filter]:1}:{})
  const [id,select]=useState(''),[qty,amount]=useState<Record<string,number>>({}),[note,reason]=useState('')
  const t=id?find(s.transfers,id):null
  return <main className="page"><PageHeader title="Transferts entre dépôts"/>
    <div className="card p-5 grid grid-cols-1 gap-4">
      <div className="tools">Source <WarehouseSelector value={from} set={pick}/> → Destination <WarehouseSelector title="Destination" value={to} set={target}/>
        {from===to&&<span className="text-red-500">Choisissez deux dépôts distincts.</span>}</div>
      <ProductSearch q={q} set={set}/>
      {q&&search(s,q,from).slice(0,8).map(({p})=><button className="row secondary" key={p.id} onClick={()=>{edit({...items,[p.id]:(items[p.id]||0)+1});set('')}}>{p.ref} · {p.name} <span>+ Ajouter</span></button>)}
      {Object.entries(items).map(([product,n])=><div key={product} className="row flex-wrap">
        {label(s.products,product)} · {available(balance(s,from,product))} disponibles
        <QuantityInput min="1" n={n} set={v=>edit({...items,[product]:v})}/>
        <button className="link" onClick={()=>{const next={...items};delete next[product];edit(next)}}>Retirer</button>
      </div>)}
      <button className="primary" disabled={busy||from===to||!Object.keys(items).length} onClick={async()=>{
        if(await run('Brouillon créé',d=>{transfer(d,from,to,items)}))edit({})
      }}>Créer le brouillon</button>
    </div>
    <DataTable rows={[...s.transfers].reverse()} columns={[
      {name:'Transfert',cell:r=><button className="link" onClick={()=>{select(r.id);amount({});reason('')}}>{r.id.slice(0,8)} · Ouvrir</button>},
      {name:'Source',cell:r=>label(s.sites,r.site)},{name:'Destination',cell:r=>label(s.sites,r.to)},
      {name:'En transit',cell:r=>['En transit','Partiel'].includes(r.status)?sum(r.items,i=>i.qty-i.received):0},
      {name:'État',cell:r=><StatusBadge>{r.status}</StatusBadge>}
    ]}/>
    {t&&<SlideOverPanel title={label(s.sites,t.site)+' → '+label(s.sites,t.to)+' · '+t.status} close={()=>select('')}>
      {t.items.map(i=><div className="row card p-4" key={i.id}>
        {label(s.products,i.product)} · {i.received} / {i.qty} reçus
        {['En transit','Partiel'].includes(t.status)&&<QuantityInput max={i.qty-i.received} n={qty[i.product]??0} set={n=>amount({...qty,[i.product]:n})}/>}
      </div>)}
      {['Brouillon','Prêt'].includes(t.status)&&([t.status==='Prêt'?'Expédier':'Prêt','Annulé'] as const).map(a=>
        <button className="secondary" key={a} onClick={()=>run('Transfert mis à jour',(d,op)=>dispatch(d,op,id,a))}>{a==='Annulé'?'Annuler':a}</button>)}
      {t.status==='Reçu'&&t.items.some(i=>i.received<i.qty)&&<p>Clôturé avec retour du reliquat à la source.</p>}
      {t.notes.map(n=><p key={n}>{n}</p>)}
      {['En transit','Partiel'].includes(t.status)&&<>
        <input className="field" value={note} placeholder="Écart ou observation" onChange={e=>reason(e.target.value)}/>
        <button className="secondary" onClick={()=>amount(Object.fromEntries(t.items.map(i=>[i.product,i.qty-i.received])))}>Tout le reliquat</button>
        <button className="primary" onClick={async()=>{
          if(await run('Réception enregistrée',(d,op)=>receive(d,op,id,qty,note))){amount({});reason('')}
        }}>Valider la réception</button>
        <button className="secondary" disabled={!note.trim()||busy} onClick={()=>{
          if(confirm('Toutes les unités non reçues sont-elles physiquement revenues au dépôt source ?'))
            void run('Retour du reliquat enregistré',(d,op)=>returnTransit(d,op,t.id,note))
        }}>Confirmer le retour du reliquat au départ et clôturer</button>
      </>}
    </SlideOverPanel>}
  </main>
}
