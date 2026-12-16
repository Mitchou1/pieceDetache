import {useState} from 'react'
import {ProductSearch,QuantityInput,SlideOverPanel,WarehouseSelector} from '../components'
import {useStore} from '../workspace'
import {day,find,entity,label,type State} from '../domain/model'
import {search} from '../domain/search'
import {money} from '../domain/report'
import {gross,discount,net} from '../domain/finance'
import {createDocument,line,summarize,saveDocument,remaining,documents,convert} from './documents'
import {priceWarning,tariff} from './pricing'
import {purchase,titles,type Document,type CommercialDocumentLine as Line} from './types'
import {CustomerPicker,SupplierPicker,MoneyInput,PDFPreview,documentData} from './shared'

export function duplicate(s:State,d:Document){
  const copy=createDocument(s,d.kind,d.site,d.party)
  copy.lines=d.lines.map(l=>({...l,...entity(),source:'',sourceLine:'',reservation:'',movement:'',cost:0}))
  copy.notes=d.notes
  return copy
}
export function CommercialDocumentEditor({initial,close,done}:{initial:Document;close:()=>void;done:(id:string)=>void}){
  const {s,run,busy,error}=useStore()
  const [d,change]=useState(initial),[q,set]=useState('')
  const buy=purchase(d.kind),credit=['AV','AF'].includes(d.kind),linked=!!initial.lines[0]?.source
  const patch=(fields:Partial<Document>)=>change({...d,...fields})
  const results=search(s,q,d.site,s.products.filter(p=>p.active)).slice(0,10)
  function add(id:string){
    const product=find(s.products,id)
    const existing=d.lines.find(l=>l.product===id)
    if(existing)edit(existing,{qty:existing.qty+1})
    else patch({lines:[...d.lines,line(s,d,product)]})
    set('')
  }
  function edit(l:Line,fields:Partial<Line>){
    const next={...l,...fields}
    if(fields.qty&&fields.qty>0&&Number.isSafeInteger(fields.qty)){
      if(!linked&&!buy){
        const p=find(s.products,l.product)
        if(l.unit===net(tariff(s,p,d.party,l.qty).price,p.vat))next.unit=net(tariff(s,p,d.party,fields.qty).price,p.vat)
      }
      if(linked&&l.source){
        const src=find(find(documents(s),l.source).lines,l.sourceLine)
        next.fees=Math.round(src.fees*fields.qty/src.qty)
      }
    }
    patch({lines:d.lines.map(x=>x.id===next.id?next:x)})
  }
  let preview:Document|undefined
  try{preview=summarize(d)}catch{preview=undefined}
  async function save(post:boolean){
    if(await run(post?'Document validé':'Brouillon enregistré',(draft,op)=>{saveDocument(draft,op,d,post)}))done(d.id)
  }
  const Picker=buy?SupplierPicker:CustomerPicker
  return <SlideOverPanel title={titles[d.kind]+' · '+(d.number||'Création')} close={close}>
    <div className="card p-4 formgrid">
      {linked||d.lines.length?<><b>{d.partyName}</b><b>{label(s.sites,d.site)}</b></>:<>
        <label>{buy?'Fournisseur':'Client'}<Picker v={d.party} set={v=>{if(v)change({...createDocument(s,d.kind,d.site,v),id:d.id,number:d.number})}}/></label>
        <label>Dépôt<WarehouseSelector value={d.site} set={site=>patch({site})}/></label></>}
      <label>Date<input className="field" type="date" value={day(d.date)} onChange={e=>{if(e.target.value)patch({date:e.target.value+'T12:00:00.000Z'})}}/></label>
      <label>Échéance<input className="field" type="date" value={d.due} onChange={e=>patch({due:e.target.value})}/></label>
      <label>Conditions<input className="field" value={d.terms} onChange={e=>patch({terms:e.target.value})}/></label>
      <label>Notes<input className="field" value={d.notes} onChange={e=>patch({notes:e.target.value})}/></label>
    </div>
    {d.kind==='CC'&&<label><input type="checkbox" checked={d.reserve} onChange={()=>patch({reserve:!d.reserve})}/> Réserver les quantités à la validation</label>}
    {d.kind==='FA'&&!initial.lines.some(l=>l.source&&find(documents(s),l.source).kind==='BL')&&<label><input type="checkbox" checked={d.immediate} onChange={()=>patch({immediate:!d.immediate})}/> Remise immédiate avec sortie de stock</label>}
    {!linked&&<><ProductSearch q={q} set={set} enter={()=>{
      if(q&&results.filter(r=>r.rank===0).length===1)add(results[0].p.id)
      else error('Sélectionnez une référence exacte.')
    }}/>
      {q&&results.map(({p})=><button className="secondary row" key={p.id} onClick={()=>add(p.id)}>{p.ref} · {p.name}<span>+ Ajouter</span></button>)}</>}
    {d.lines.map(l=>{
      const p=find(s.products,l.product)
      const src=l.source?find(documents(s),l.source):null,original=src?find(src.lines,l.sourceLine):null
      const valid=preview?.lines.find(x=>x.id===l.id)
      const warning=valid&&!buy&&!credit?priceWarning(s,d.site,d.party,p,Math.round(valid.total/valid.qty)):''
      return <div key={l.id} className="card p-4 space-y-3">
        <div className="row"><b>{l.ref} · {l.name}</b><button className="link" onClick={()=>patch({lines:d.lines.filter(x=>x.id!==l.id)})}>Retirer</button></div>
        {src&&original&&<p className="caption">{src.number} · Reliquat {remaining(s,src,original)} · PU initial {money(original.unit)} · Écart unitaire {money(l.unit-original.unit)}</p>}
        <div className="formgrid">
          <label>Quantité {d.kind==='BR'?'acceptée':''}<QuantityInput min={1} n={l.qty} set={qty=>edit(l,{qty})}/></label>
          <label>Prix unitaire HT<MoneyInput disabled={credit} n={l.unit} set={unit=>edit(l,{unit})}/></label>
          <label>Remise %<QuantityInput disabled={credit} step=".01" n={l.discount} set={discount=>edit(l,{discount})}/></label>
          <label>TVA %<QuantityInput disabled={credit} step=".01" n={l.vat} set={vat=>edit(l,{vat})}/></label>
          {buy&&<label>Transport et frais HT de ligne<MoneyInput disabled={credit} n={l.fees} set={fees=>edit(l,{fees})}/></label>}
          {d.kind==='BR'&&<label>Refusés pour dommages, hors stock<QuantityInput n={l.damaged} set={damaged=>edit(l,{damaged})}/></label>}
        </div>
        {warning&&<p role="alert" className="text-accent">{warning}</p>}
      </div>
    })}
    {preview?<PDFPreview data={documentData(s,preview)}/>:<p role="alert">Vérifiez les montants, taux et quantités.</p>}
    <div className="tools sticky bottom-0 bg-canvas py-3">
      <button className="secondary" disabled={busy||!preview||!d.lines.length} onClick={()=>save(false)}>Brouillon</button>
      <button className="primary" disabled={busy||!preview?.total} onClick={()=>save(true)}>Valider {preview&&money(preview.total)}</button>
    </div>
  </SlideOverPanel>
}
