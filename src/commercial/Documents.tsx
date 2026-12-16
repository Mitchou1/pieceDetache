import {useState} from 'react'
import {PageHeader,SlideOverPanel,QuantityInput} from '../components'
import {useStore} from '../workspace'
import {day,find,label,type State} from '../domain/model'
import {money,inPeriod} from '../domain/report'
import {sum} from '../domain/finance'
import {book} from './parties'
import {titles,purchase,destinations,treatments,type Kind,type Document} from './types'
import {convert,createDocument,cancelDocument,remaining,validated,flow} from './documents'
import {paymentStatus} from './ledger'
import {acceptReturn,releaseQuarantine} from './returns'
import {CommercialDocumentEditor,duplicate} from './Editor'
import {DocumentStatusBadge,PaymentStatusBadge,Register,PrintableDocument,PDFPreview,documentData,DocumentTimeline,Stats,Site} from './shared'
import {PaymentAllocationDialog} from './Finance'

export function financial(s:State,d:Document){
  return book(s).entries.find(e=>e.source===(d.pos||d.id))
}
function ReturnForm({doc,close}:{doc:Document;close:()=>void}){
  const {s,run,busy}=useStore()
  const [id,pick]=useState(doc.lines[0].id),[qty,set]=useState(1),[dest,to]=useState(doc.kind==='FF'?'Retour fournisseur':'Disponible')
  const [reason,note]=useState('Erreur de référence'),[treatment,pay]=useState('Avoir')
  return <div className="card p-4 space-y-3">
    <h2>Accepter un retour et créer l’avoir</h2>
    <div className="formgrid">
      <label>Article<select className="field" value={id} onChange={e=>pick(e.target.value)}>{doc.lines.map(l=><option key={l.id} value={l.id}>{l.ref} · reste {remaining(s,doc,l)}</option>)}</select></label>
      <label>Quantité<QuantityInput n={qty} set={set}/></label>
      <label>Motif<select className="field" value={reason} onChange={e=>note(e.target.value)}>{['Erreur de référence','Produit défectueux','Incompatibilité véhicule','Garantie','Échange','Autre'].map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Destination<select className="field" value={dest} disabled={doc.kind==='FF'} onChange={e=>to(e.target.value)}>{destinations.map(v=><option key={v}>{v}</option>)}</select></label>
      <label>Traitement<select className="field" value={treatment} onChange={e=>pay(e.target.value)}>{treatments.map(v=><option key={v}>{v}</option>)}</select></label>
    </div>
    {treatment==='Échange'&&<p>Un avoir sera disponible sur la nouvelle facture de remplacement.</p>}
    <button className="primary" disabled={busy} onClick={async()=>{
      if(await run('Retour accepté et avoir enregistré',(d,op)=>{acceptReturn(d,op,{document:doc.id,line:id,qty,destination:dest,treatment,reason})}))close()
    }}>Confirmer le retour</button>
  </div>
}
export function Documents(){
  const {s,page,filter,site,run,go,error}=useStore()
  const b=book(s),buy=page==='Achats',returns=page==='Retours & avoirs'
  const [start,arg]=filter.split('|')
  const [kind,pick]=useState<Kind|''>(start in titles?start as Kind:'')
  const [status,set]=useState(''),[chosen,choose]=useState<string[]>([]),[id,inspect]=useState(start==='open'?arg:'')
  const [editor,edit]=useState<Document>(),[payment,pay]=useState(false),[back,accept]=useState(false)
  const rows=b.documents.filter(d=>(returns?['AV','AF'].includes(d.kind):purchase(d.kind)===buy)&&(!site||d.site===site)&&(!kind||kind===d.kind)&&
    (!status||d.status===status)&&(!arg||start!=='period'||inPeriod(d.date,+arg))).reverse()
  const doc=b.documents.find(d=>d.id===id)
  const partyId=(start in titles&&arg?arg:(buy?s.suppliers:s.customers).find(c=>c.terms?.active)?.id)||''
  const [launched,launch]=useState(false)
  if(!launched&&kind&&arg&&start in titles&&['DV','BC'].includes(kind)){
    launch(true)
    if((buy?s.suppliers:s.customers).some(x=>x.id===arg&&x.terms?.active))edit(createDocument(s,kind,site||s.sites[0].id,arg))
  }
  function startEditor(next:()=>Document){
    try{edit(next());inspect('');accept(false)}catch(e){error((e as Error).message)}
  }
  function select(id:string){inspect(id);pay(false);accept(false)}
  const types=(Object.keys(titles) as Kind[]).filter(k=>returns?['AV','AF'].includes(k):purchase(k)===buy)
  const valid=rows.filter(validated)
  const total=sum(valid.filter(d=>['FF','FA'].includes(d.kind)),d=>d.total)
  function source(d:Document){return [...new Set(d.lines.map(l=>b.documents.find(x=>x.id===l.source)?.number||s.sales.find(v=>v.id===l.source)?.number||''))].join(', ')}
  return <main className="page">
    <PageHeader title={page} subtitle="Documents liés · Écritures locales en TND"><Site/>
      {!returns&&<button className="primary" onClick={()=>startEditor(()=>createDocument(s,kind&&!['AV','AF'].includes(kind)?kind:buy?'BC':'DV',site||s.sites[0].id,partyId))}>
        + {kind&&!['AV','AF'].includes(kind)?titles[kind]:buy?'Commande fournisseur':'Devis'}</button>}
      {returns&&<><button className="secondary" onClick={()=>go('Documents clients','FA')}>Choisir une facture client</button>
        <button className="secondary" onClick={()=>go('Achats','FF')}>Choisir une facture fournisseur</button></>}
    </PageHeader>
    <Stats items={{Documents:rows.length,Validés:valid.length,'Factures TTC':money(total),'Avoirs TTC':money(sum(valid.filter(d=>['AV','AF'].includes(d.kind)),d=>d.total))}}/>
    <div className="tools">{(['',...types] as (Kind|'')[]).map(k=><button key={k} className={kind===k?'primary':'secondary'} onClick={()=>{pick(k);choose([])}}>{k?titles[k]:'Tous'}</button>)}
      {buy&&<button className="secondary" onClick={()=>go('Retours & avoirs','AF')}>Retours</button>}
      {!!chosen.length&&<button className="primary" onClick={()=>startEditor(()=>convert(s,chosen.map(v=>find(b.documents,v)),'FA'))}>Facture groupée ({chosen.length})</button>}
    </div>
    <Register name={page} rows={rows} date={d=>d.date} filters={<select className="field" value={status} onChange={e=>set(e.target.value)}>
      <option value="">Tous les états</option>{['Brouillon','Validé','Partiellement livré','Livré','Annulé'].map(v=><option key={v}>{v}</option>)}</select>}
      fields={{Numéro:d=>d.number,Date:d=>day(d.date),Tiers:d=>d.partyName,Type:d=>titles[d.kind],Origines:source,
        Statut:d=>d.status,TTC:d=>money(d.total),Paiement:d=>financial(s,d)?paymentStatus(financial(s,d)):d.pos?'Réglé':'—',
        Reliquats:d=>d.lines.map(l=>l.ref+' × '+remaining(s,d,l)).join(', ')}}
      actions={d=><div className="tools">{d.kind==='BL'&&validated(d)&&d.lines.some(l=>remaining(s,d,l)>0)&&<input type="checkbox" aria-label={'Grouper '+d.number} checked={chosen.includes(d.id)} onChange={()=>choose(chosen.includes(d.id)?chosen.filter(v=>v!==d.id):[...chosen,d.id])}/>}
        <button className="link" onClick={()=>select(d.id)}>Ouvrir</button></div>}/>
    {returns&&<Register name="Retours physiques" rows={b.returns.filter(r=>(!site||r.site===site)&&(start!=='period'||inPeriod(r.date,+arg)))} date={r=>r.date}
      fields={{Date:r=>day(r.date),Facture:r=>find(b.documents,r.document).number,Qté:r=>r.qty,Destination:r=>r.destination,Traitement:r=>r.treatment,Motif:r=>r.reason,Chronologie:r=>r.events.join(' · ')}}
      actions={r=><div className="tools"><button className="link" onClick={()=>select(r.credit)}>Avoir</button>{r.destination==='Quarantaine'&&['Disponible','Endommagé','Retour fournisseur'].map(v=>
        <button key={v} className="secondary" onClick={()=>run('Destination confirmée',(d,op)=>releaseQuarantine(d,op,r.id,v))}>{v}</button>)}</div>}/>}
    {doc&&<SlideOverPanel title={doc.number+' · '+doc.partyName} close={()=>select('')}>
      <div className="tools"><DocumentStatusBadge doc={doc}/>{financial(s,doc)?<PaymentStatusBadge entry={financial(s,doc)}/>:doc.pos?'Réglé':''}<PrintableDocument data={documentData(s,doc)}/></div>
      <PDFPreview data={documentData(s,doc)}/>
      <div className="tools">
        {doc.status==='Brouillon'&&<button className="primary" onClick={()=>startEditor(()=>structuredClone(doc))}>Modifier et valider</button>}
        {!['AV','AF'].includes(doc.kind)&&<button className="secondary" onClick={()=>startEditor(()=>duplicate(s,doc))}>Dupliquer</button>}
        {validated(doc)&&doc.lines.some(l=>remaining(s,doc,l)>0)&&flow[doc.kind].map(k=>
          <button key={k} className="primary" onClick={()=>startEditor(()=>convert(s,[doc],k))}>→ {titles[k]} {['AV','AF'].includes(k)?'financier':''}</button>)}
        {validated(doc)&&['FA','FF'].includes(doc.kind)&&<>
          <button className="secondary" onClick={()=>accept(!back)}>Retour physique</button>
          <button className="secondary" onClick={()=>pay(true)}>Règlement</button>
        </>}
        {(doc.status==='Brouillon'||doc.status==='Validé'&&['CC','DV','BC'].includes(doc.kind))&&<button className="link" onClick={()=>{
          if(confirm('Annuler ce document ?'))void run('Document annulé',(d,op)=>cancelDocument(d,op,doc.id))
        }}>Annuler</button>}
      </div>
      {back&&<ReturnForm doc={doc} close={()=>accept(false)}/>}
      <DocumentTimeline items={doc.events}/>
      {doc.lines.filter(l=>l.source&&!doc.pos).map(l=>{
        const origin=find(b.documents,l.source),old=find(origin.lines,l.sourceLine)
        return <button key={l.id} className="card p-3 text-left" onClick={()=>select(origin.id)}>{origin.number} · {l.ref} · {l.qty} / {old.qty} · Écart PU HT {money(l.unit-old.unit)} · Reliquat {remaining(s,origin,old)}</button>
      })}
      {payment&&<PaymentAllocationDialog id={doc.party} supplier={purchase(doc.kind)} initial={financial(s,doc)?.id} site={doc.site} close={()=>pay(false)}/>}
    </SlideOverPanel>}
    {editor&&<CommercialDocumentEditor initial={editor} close={()=>edit(undefined)} done={id=>{edit(undefined);choose([]);select(id)}}/>}
  </main>
}
