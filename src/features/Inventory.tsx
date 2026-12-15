import {useState} from 'react'
import {BarcodeInput,DataTable,PageHeader,ProductSearch,WarehouseSelector,StatusBadge} from '../components'
import {useStore} from '../workspace'
import {find,label,stamp,type InventorySession,type InventoryItem} from '../domain/model'
import {balance,value} from '../domain/stock'
import {countSession,saveCount} from '../domain/operations'
import {search} from '../domain/search'
import {locationText,normalize} from '../domain/catalog'
import {download} from '../domain/files'
import {Select} from './ProductForm'
import {money} from '../service'
import {printSheet} from '../print'

export function Inventory(){
  const {s,site,run,error,busy}=useStore()
  const [w,pick]=useState(site||s.sites[0].id),[step,next]=useState(0),[blind,hide]=useState(true),[draft,load]=useState<InventorySession>()
  const [cat,category]=useState(''),[location,place]=useState(''),[q,set]=useState(''),[ids,select]=useState<string[]>([])
  const rows=search(s,q,w).map(r=>r.p).filter(p=>(!cat||p.category===cat)&&normalize(locationText(balance(s,w,p.id).location)).includes(normalize(location)))
  function update(id:string,patch:Partial<InventoryItem>){
    if(draft)load({...draft,items:draft.items.map(i=>i.id===id?{...i,...patch}:i)})
  }
  function report(){
    return [['Référence','Désignation','Théorique','Compté','Écart','Valeur','Motif'],...draft!.items.map(i=>{
      const p=find(s.products,i.product)
      return [p.ref,p.name,String(i.expected),String(i.actual),String(i.actual!-i.expected),money(value(i.actual!-i.expected,i.cost)),i.reason]
    })]
  }
  async function submit(final:boolean){
    if(!draft)return
    if(await run(final?'Inventaire validé':'Brouillon enregistré',(d,op)=>saveCount(d,op,draft,final))){
      if(final)load({...draft,closed:true})
      else next(0)
    }
  }
  const conflict=(i:InventoryItem)=>!draft?.closed&&balance(s,w,i.product).version!==i.version
  return <main className="page">
    <PageHeader title="Inventaires"><button className="secondary" onClick={()=>{next(0);select([]);load(undefined)}}>Nouvel inventaire</button></PageHeader>
    <div className="tools">{['Dépôt','Sélection','Comptage','Écarts','Validation'].map((t,i)=><span key={t} className={i===step?'font-bold text-accent':'text-muted'}>{i+1}. {t}　</span>)}</div>
    {step===0&&<>
      <div className="tools"><WarehouseSelector value={w} set={v=>{pick(v);select([])}}/><label><input type="checkbox" checked={blind} onChange={()=>hide(!blind)}/> Comptage à l’aveugle</label>
        <button className="primary" onClick={()=>next(1)}>Sélectionner les produits</button></div>
      <DataTable rows={[...s.inventories].reverse()} columns={[
        {name:'Session',cell:i=>stamp(i.at)},{name:'Dépôt',cell:i=>label(s.sites,i.site)},{name:'Produits',cell:i=>i.items.length},
        {name:'État',cell:i=>i.closed?'Validé':'Brouillon'},
        {name:'Action',cell:i=><button className="link" onClick={()=>{load(i);pick(i.site);hide(i.blind);next(i.closed?4:2)}}>{i.closed?'Rapport':'Reprendre'}</button>}
      ]}/>
    </>}
    {step===1&&<>
      <div className="tools"><ProductSearch q={q} set={set}/><Select rows={s.categories.filter(c=>!c.parent)} v={cat} set={category} empty="Toutes les catégories"/>
        <input className="field" placeholder="Emplacement" value={location} onChange={e=>place(e.target.value)}/>
        <button className="secondary" onClick={()=>select(rows.map(p=>p.id))}>Tous les résultats</button>
        <button className="primary" disabled={!ids.length} onClick={()=>{load(countSession(s,w,ids,blind));next(2)}}>Compter ({ids.length})</button>
      </div>
      <DataTable rows={rows} columns={[
        {name:'Choix',cell:p=><input type="checkbox" checked={ids.includes(p.id)} onChange={e=>select(e.target.checked?[...ids,p.id]:ids.filter(id=>id!==p.id))}/>},
        {name:'Référence',cell:p=>p.ref},{name:'Désignation',cell:p=>p.name},{name:'Emplacement',cell:p=>locationText(balance(s,w,p.id).location)}
      ]}/>
    </>}
    {step>=2&&draft&&<>
      <div className="tools">
        {step===2&&<BarcodeInput scan={v=>{
          const i=draft.items.find(i=>{const p=find(s.products,i.product);return v&&(p.barcode===v||p.ref===v)})
          if(i)update(i.id,{actual:(i.actual??0)+1});else error('Article absent du relevé')
        }}/>}
        <strong>{draft.items.filter(i=>i.actual!==null).length} / {draft.items.length} comptés · {label(s.sites,w)}</strong>
        {!draft.closed&&<>
          <button className="secondary" onClick={()=>submit(false)}>Enregistrer le brouillon</button>
          {step>2&&<button className="secondary" onClick={()=>next(step-1)}>Retour</button>}
          {step<4?<button className="primary" disabled={draft.items.some(i=>i.actual===null)} onClick={()=>next(step+1)}>{step===2?'Analyser les écarts':'Vérifier'}</button>:
            <button className="primary" disabled={busy||draft.items.some(conflict)} onClick={()=>submit(true)}>Valider les ajustements</button>}
        </>}
        {draft.closed&&<><button className="secondary" onClick={()=>download(report(),'inventaire')}>Exporter CSV</button>
          <button className="secondary" onClick={()=>printSheet('Inventaire · '+stamp(draft.at),report())}>Imprimer</button></>}
      </div>
      {!draft.closed&&draft.items.some(conflict)&&<button className="secondary" onClick={()=>{
        load({...draft,items:draft.items.map(i=>conflict(i)?{...i,actual:null,version:balance(s,w,i.product).version,expected:balance(s,w,i.product).qty,cost:balance(s,w,i.product).average}:i)})
        next(2)
      }}>Mouvements détectés · Recompter les références concernées</button>}
      <DataTable<InventoryItem> rows={draft.items} columns={[
        {name:'Article',cell:i=>find(s.products,i.product).ref+' · '+label(s.products,i.product)},
        {name:'Compté',cell:i=>step===2?<input className="field w-28" type="number" min="0" placeholder="Non compté" value={i.actual??''} onChange={e=>update(i.id,{actual:e.target.value===''?null:+e.target.value})}/>:i.actual},
        ...(!draft.blind||step>2?[{name:'Théorique',cell:(i:InventoryItem)=>i.expected}]:[]),
        ...(step>2?[
          {name:'Écart',cell:(i:InventoryItem)=>i.actual!-i.expected},{name:'Valeur',cell:(i:InventoryItem)=>money(value(i.actual!-i.expected,i.cost))},
          {name:'Motif',cell:(i:InventoryItem)=>step===3&&i.actual!==i.expected?<input className="field" required value={i.reason} placeholder="Obligatoire" onChange={e=>update(i.id,{reason:e.target.value})}/>:i.reason},
          {name:'État',cell:(i:InventoryItem)=><StatusBadge>{conflict(i)?'Conflit':draft.closed?'Validé':i.actual===i.expected?'Conforme':'Écart'}</StatusBadge>}
        ]:[])
      ]}/>
    </>}
  </main>
}
