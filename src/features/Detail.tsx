import {useState} from 'react'
import {ActivityTimeline,SlideOverPanel,ProductThumbnail,StockIndicator,QuantityInput,CurrencyInput,WarehouseSelector} from '../components'
import {useStore} from '../workspace'
import {find,label,stamp,now,type Product,type StockMovement} from '../domain/model'
import {StockService,balance,scale,value,status} from '../domain/stock'
import {cost,sum,ratio} from '../domain/finance'
import {locationText} from '../domain/catalog'
import {ProductForm} from './ProductForm'
import {money} from '../service'
import {printSheet} from '../print'

export const labels=(products:Product[])=>printSheet('Étiquettes',products.map(p=>[p.name,p.ref,p.barcode,money(p.price)]),'Étiquettes')
const actions={PURCHASE_RECEIPT:'Réceptionner',reserve:'Réserver',INVENTORY_ADJUSTMENT:'Corriger le stock',DAMAGE:'Casse',LOSS:'Perte',SUPPLIER_RETURN:'Retour fournisseur'}
function Spark({data}:{data:number[]}){
  const max=Math.max(1,...data)
  return <svg viewBox="0 0 300 62" className="w-full max-h-28"><polyline stroke="#ff5c00" fill="none" strokeWidth="2" points={data.map((v,i)=>i*298/Math.max(1,data.length-1)+','+(60-v/max*57)).join(' ')}/>
    {data.map((v,i)=><circle key={i} cx={i*298/Math.max(1,data.length-1)} cy={60-v/max*57} r="2" fill="#ff5c00"><title>{v}</title></circle>)}</svg>
}
export function Detail({id,close}:{id:string;close:()=>void}){
  const {s,site,siteChange,go,run,lost,busy}=useStore()
  const p=find(s.products,id)
  const [w,pick]=useState(site||s.sites[0].id),[mode,set]=useState(''),[qty,amount]=useState(1),[unit,price]=useState(cost(p))
  const [reason,note]=useState(''),[doc,ref]=useState(''),[origin,purchase]=useState('')
  const b=balance(s,w,id)
  const history=s.moves.filter(m=>m.product===id&&m.site===w)
  const purchases=history.filter(m=>m.type==='PURCHASE_RECEIPT')
  const sold=s.sales.filter(v=>v.site===w&&!v.voided).flatMap(v=>v.lines.filter(l=>l.product===id).map(l=>({...l,at:v.at})))
  const last=history.at(-1)
  const days=last?Math.floor((Date.now()-Date.parse(last.at))/86400000):null
  if(['Modifier','Dupliquer'].includes(mode))return <ProductForm initial={p} duplicate={mode==='Dupliquer'} close={close}/>
  async function validate(){
    if(await run('Opération enregistrée',(draft,op)=>{
      const engine=new StockService(draft,op)
      if(mode==='reserve')engine.reserve(w,id,qty)
      else if(mode==='SUPPLIER_RETURN'&&origin)engine.returnPurchase(origin,qty,reason)
      else engine.move(w,id,mode as StockMovement['type'],mode==='INVENTORY_ADJUSTMENT'?qty-b.qty:mode==='PURCHASE_RECEIPT'?qty:-qty,
        reason,doc||op,mode==='PURCHASE_RECEIPT'?unit*scale:undefined)
    })){set('');note('');ref('')}
  }
  return <SlideOverPanel title={p.ref} close={close}>
    <div className="card p-5 space-y-3">
      <div className="row"><ProductThumbnail p={p}/><h2>{p.name}</h2><b>{money(p.price)}</b></div>
      {p.image&&<img src={p.image.url} className="max-h-52 mx-auto" alt={p.name}/>}
      <p>{label(s.brands,p.brand)} · {label(s.categories,p.category)} · {p.active?'Actif':'Archivé'} · {p.unit}</p>
      <p className="font-mono text-xs">{p.barcode} {p.manufacturer} {p.references.map(r=>r.kind+' '+r.value).join(' · ')}</p>
      <p>{p.description}</p>
      {s.sites.map(d=><div className="row flex-wrap" key={d.id}><b>{d.name}</b><span className="caption">{locationText(balance(s,d.id,id).location)}</span><StockIndicator row={balance(s,d.id,id)}/></div>)}
    </div>
    <div className="tools"><WarehouseSelector value={w} set={v=>{pick(v);purchase('')}}/>
      <button className="primary" disabled={!p.active} onClick={()=>{siteChange(w);go('Vente comptoir',id)}}>Vendre</button>
      {Object.entries(actions).map(([k,v])=><button key={k} className="secondary" onClick={()=>{set(k);amount(k==='INVENTORY_ADJUSTMENT'?b.qty:1)}}>{v}</button>)}
      <button className="secondary" onClick={()=>{siteChange(w);go('Transferts dépôts',id)}}>Transférer</button>
      {['Modifier','Dupliquer'].map(v=><button key={v} className="secondary" onClick={()=>set(v)}>{v}</button>)}
      <button className="secondary" onClick={()=>labels([p])}>Étiquette</button>
      <button className="secondary" onClick={()=>lost(id)}>Demande non satisfaite</button>
      <button className="link" onClick={()=>{if(confirm('Modifier le statut de cette fiche ?'))void run('Statut mis à jour',d=>{find(d.products,id).active=!p.active})}}>{p.active?'Archiver':'Réactiver'}</button>
    </div>
    {mode&&<div className="card p-4 space-y-3"><h2>{actions[mode as keyof typeof actions]}</h2>
      <div className="formgrid"><label>{mode==='INVENTORY_ADJUSTMENT'?'Nouveau stock physique':'Quantité'}<QuantityInput n={qty} set={amount}/></label>
        {mode==='PURCHASE_RECEIPT'&&<label>Coût unitaire HT<CurrencyInput n={unit} set={price}/></label>}
        {mode==='SUPPLIER_RETURN'&&<label>Réception d’origine<select className="field" value={origin} onChange={e=>purchase(e.target.value)}>
          <option value="">Non identifiée · PAMP actuel</option>
          {purchases.map(m=><option key={m.id} value={m.id}>{m.doc} · {stamp(m.at)} · {money(value(1,m.cost))}</option>)}
        </select></label>}
        {mode!=='reserve'&&<><label>Motif obligatoire<input className="field" value={reason} onChange={e=>note(e.target.value)}/></label>
          {!(mode==='SUPPLIER_RETURN'&&origin)&&<label>Document (automatique si vide)<input className="field" value={doc} onChange={e=>ref(e.target.value)}/></label>}</>}
      </div><button className="primary" disabled={busy} onClick={validate}>Valider</button></div>}
    {s.reservations.filter(r=>r.product===id&&r.site===w&&!r.released).map(r=><button key={r.id} className="secondary" onClick={()=>run('Réservation libérée',(d,op)=>new StockService(d,op).release(r.id))}>Libérer {r.qty} · {stamp(r.at)}</button>)}
    <div className="rounded-xl bg-carbon text-white p-5 space-y-2"><h2>Analyse intelligente · règles locales</h2>
      <p>{status(b)==='Disponible'?'Disponibilité au-dessus du seuil.':'Réapprovisionnement conseillé selon le seuil de '+Math.max(b.min,b.safety)+' unités.'}</p>
      <p>{days===null?'Aucun mouvement':days+' jour(s) sans mouvement'} · Dernière vente {sold.length?stamp(sold.at(-1)!.at):'—'}</p>
      <p>Marge réalisée {money(sum(sold,l=>ratio(l.net,l.qty-l.returned,l.qty)-value(l.qty-l.returned,l.cost)))} · PAMP {money(value(1,b.average))}</p>
    </div>
    <div className="formgrid"><div className="card p-4">Rotation · stock après mouvement<Spark data={history.map(m=>m.after)}/></div>
      <div className="card p-4">Coûts de réception (TND)<Spark data={purchases.map(m=>value(1,m.cost)/1000)}/></div></div>
    {Object.entries({
      Fournisseurs:p.offers.map(o=>label(s.suppliers,o.supplier)+' · '+o.ref+' · '+money(o.price)),
      Compatibilités:p.vehicles.map(v=>[v.make,v.model,v.engine,v.start,v.end,v.source].join(' ')),
      Achats:purchases.map(m=>stamp(m.at)+' · '+m.delta+' × '+money(value(1,m.cost))),
      Ventes:sold.map(l=>stamp(l.at)+' · '+l.qty+' × '+money(l.price)+' · Retours '+l.returned),
      'Historique des prix':s.prices.filter(h=>h.product===id).map(h=>stamp(h.at)+' · '+money(h.price))
    }).map(([title,items])=><details className="card p-4" key={title}><summary className="cursor-pointer font-semibold mb-2">{title} ({items.length})</summary><ActivityTimeline items={items.reverse()}/></details>)}
  </SlideOverPanel>
}
