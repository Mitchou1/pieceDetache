import {useState} from 'react'
import {useStore} from '../workspace'
import {Modal} from '../ui'
import {PageHeader,SlideOverPanel,WarehouseSelector} from '../components'
import {methods,find,label,day,type Payment,type State} from '../domain/model'
import {money} from '../domain/report'
import {sum} from '../domain/finance'
import {PaymentAllocationService,outstanding,age,plusDays,paymentStatus} from './ledger'
import {analytics} from './analytics'
import {book,party} from './parties'
import type {AccountEntry} from './types'
import {CustomerPicker,SupplierPicker,DocumentTimeline,DueDateIndicator,Register,PrintableDocument,PDFPreview,MoneyInput,Stats,Site,Tabs} from './shared'

export function PaymentAllocationDialog({id,supplier,initial,site,close,credit,cheque=false}:{id:string;supplier:boolean;initial?:string;site:string;close:()=>void;credit?:AccountEntry;cheque?:boolean}){
  const {s,run,busy}=useStore()
  const debts=outstanding(s,id).rows.filter(e=>e.remaining&&!e.credit).sort((a,b)=>a.date.localeCompare(b.date))
  const first=debts.find(d=>d.id===initial)
  const [amount,set]=useState(credit?.remaining||first?.remaining||0),[method,pick]=useState<Payment['method']>(cheque?'Chèque':'Espèces')
  const [mode,choose]=useState(first?'Manuelle':'Anciennes d’abord'),[parts,split]=useState<Record<string,number>>(first?{[first.id]:first.remaining}:{})
  const [bank,write]=useState(''),[ref,code]=useState(''),[expected,date]=useState(plusDays(day(),book(s).chequeDays)),[notes,note]=useState('')
  const [w,select]=useState(site||s.sites[0].id)
  const manual=mode==='Avance seule'?{}:mode==='Manuelle'?parts:undefined
  const assigned=manual?sum(Object.values(manual),v=>v):Math.min(amount,sum(debts,d=>d.remaining))
  return <Modal title={(credit?'Affecter le crédit · ':'Règlement · ')+party(s,id,supplier).name} close={close}>
    <div className="grid gap-3">
      {!credit&&<><WarehouseSelector value={w} set={select}/>
        <label className="row">Montant TND<MoneyInput n={amount} set={n=>{
          set(n)
          if(first&&mode==='Manuelle'&&Object.keys(parts).length===1&&parts[first.id]===Math.min(amount,first.remaining)){
            split({[first.id]:Math.min(n,first.remaining)})
          }
        }}/></label>
        <select className="field" disabled={cheque} value={method} onChange={e=>pick(e.target.value as Payment['method'])}>{methods.slice(0,4).map(m=><option key={m}>{m}</option>)}</select>
        {method==='Chèque'&&<>
          <input className="field" placeholder="Banque" value={bank} onChange={e=>write(e.target.value)}/>
          <input className="field" placeholder="Référence" value={ref} onChange={e=>code(e.target.value)}/>
          <label>Présentation prévue <input className="field" type="date" value={expected} onChange={e=>date(e.target.value)}/></label>
          <input className="field" placeholder="Notes" value={notes} onChange={e=>note(e.target.value)}/>
        </>}</>}
      <Tabs current={mode} set={choose} values={credit?['Anciennes d’abord','Manuelle']:['Anciennes d’abord','Manuelle','Avance seule']}/>
      {mode==='Manuelle'&&debts.map(d=><label className="row" key={d.id}>{d.ref} · {money(d.remaining)}
        <MoneyInput n={parts[d.id]||0} set={n=>split({...parts,[d.id]:n})}/></label>)}
      <p>À affecter {money(assigned)} · Crédit restant {money(amount-assigned)}</p>
      <button className="primary" disabled={busy||!(amount>0)||assigned>amount||!!credit&&!assigned} onClick={async()=>{
        if(await run('Affectation enregistrée',(d,op)=>{
          const service=new PaymentAllocationService(d)
          if(credit)service.allocate(credit.id,manual)
          else service.pay(w,id,supplier,amount,method,op,manual,{bank,ref,expected,notes})
        }))close()
      }}>Confirmer</button>
    </div>
  </Modal>
}
export function AccountStatement({id,supplier}:{id:string;supplier:boolean}){
  const {s}=useStore()
  const {rows,balance,debt,credit}=outstanding(s,id)
  const data={title:'Relevé '+(supplier?'fournisseur':'client'),subtitle:party(s,id,supplier).name+' · '+day(),headers:['Date','Document','Débit','Crédit','Reste'],
    rows:rows.map(r=>[day(r.date),r.ref,r.credit?'':money(r.amount),r.credit?money(r.amount):'',money(r.remaining)]),
    totals:['Total facturé '+money(sum(rows.filter(r=>['Facture','POS'].includes(r.type)),r=>r.amount)),
      'Règlements '+money(sum(rows.filter(r=>r.type==='Règlement'),r=>r.amount)),
      'Avoirs '+money(sum(rows.filter(r=>r.type==='Avoir'),r=>r.amount)),
      'Restant '+money(debt)+' · Avances et crédits '+money(credit),'Solde net '+money(balance)]}
  return <><PrintableDocument data={data}/><PDFPreview data={data}/></>
}
function receipt(s:State,e:AccountEntry){
  return {title:'Reçu '+e.ref,subtitle:party(s,e.party,e.supplier).name+' · '+day(e.date),
    headers:['Document','Affecté'],rows:book(s).allocations.filter(a=>a.credit===e.id&&!a.cancelled).map(a=>[find(book(s).entries,a.debt).ref,money(a.amount)]),
    totals:[e.type+' '+(e.payment?.method||'')+' · '+money(e.amount),paymentStatus(e)+' · Reste '+money(e.remaining)],notes:e.payment?.method==='Chèque'?'Sous réserve d’encaissement simulé':''}
}
export function Finance(){
  const {s,site,filter,run}=useStore()
  const [tab,choose]=useState(filter||'Tous'),[supplier,side]=useState(false),[partyId,pick]=useState(''),[id,select]=useState('')
  const [pay,start]=useState(false),[useCredit,use]=useState(false)
  const b=book(s),e=b.entries.find(r=>r.id===id)
  const a=analytics(s,site,()=>true)
  const rows=b.entries.filter(r=>(!site||site===r.site)&&(!partyId||r.party===partyId)&&(
    tab==='Tous'||tab==='Règlements'&&r.type==='Règlement'||!r.cancelled&&r.remaining>0&&(tab==='Avances'?r.credit:!r.credit&&(
      tab==='Clients'&&!r.supplier||tab==='Fournisseurs'&&r.supplier||tab==='En retard'&&r.due<day()||tab==='Aujourd’hui'&&r.due===day())))).reverse()
  const Picker=supplier?SupplierPicker:CustomerPicker
  return <main className="page">
    <PageHeader title="Crédits & règlements" subtitle="Échéances, soldes ouverts et affectations"><Site/></PageHeader>
    <Stats items={{Créances:money(a.due),Dettes:money(a.owed),'Aujourd’hui':money(a.today),'En retard':money(a.overdue),'Crédits disponibles':money(a.credit)}}/>
    <div className="card p-4 space-y-3"><h2>Balance âgée clients</h2><div className="stats">
      {['Non échu','1–30 j','31–60 j','61–90 j','> 90 j'].map(v=><div key={v}><p className="caption">{v}</p><b>{money(sum(a.claims.filter(d=>age(d)===v),d=>d.remaining))}</b></div>)}
    </div></div>
    <div className="tools">
      <select className="field" value={+supplier} onChange={e=>{side(!!+e.target.value);pick('')}}><option value="0">Client</option><option value="1">Fournisseur</option></select>
      <Picker v={partyId} set={pick}/><button className="primary" disabled={!partyId} onClick={()=>start(true)}>+ Règlement ou avance</button>
    </div>
    <Tabs values={['Tous','Clients','Fournisseurs','En retard','Aujourd’hui','Règlements','Avances']} current={tab} set={choose}/>
    <Register name="Comptes" rows={rows} date={r=>r.date} fields={{Date:r=>day(r.date),Tiers:r=>party(s,r.party,r.supplier).name,Document:r=>r.ref,Type:r=>r.type,
      Montant:r=>money(r.amount),Reste:r=>money(r.remaining),Échéance:r=>r.credit?'—':r.due,Statut:paymentStatus}} actions={r=><button className="link" onClick={()=>select(r.id)}>Détails</button>}/>
    {pay&&<PaymentAllocationDialog site={site} id={partyId} supplier={supplier} close={()=>start(false)}/>}
    {e&&<SlideOverPanel title={e.ref+' · '+party(s,e.party,e.supplier).name} close={()=>select('')}>
      <PDFPreview data={receipt(s,e)}/><PrintableDocument data={receipt(s,e)}/>
      {!e.credit&&<DueDateIndicator row={e}/>}
      {!e.cancelled&&e.remaining>0&&<button className="primary" onClick={()=>use(true)}>{e.credit?'Affecter':'Régler'}</button>}
      {!e.cancelled&&e.credit&&e.remaining>0&&<button className="secondary" onClick={()=>{
        if(confirm('Rembourser tout le crédit disponible en espèces ?'))void run('Remboursement comptabilisé',(d,op)=>new PaymentAllocationService(d).refund(e.id,e.remaining,op))
      }}>Rembourser le disponible</button>}
      {!e.cancelled&&e.payment&&e.payment.method!=='Chèque'&&<button className="secondary" onClick={()=>{
        const note=prompt('Motif de compensation')
        if(note)void run('Règlement compensé',d=>new PaymentAllocationService(d).reverse(e.id,note))
      }}>Annuler le règlement</button>}
      <DocumentTimeline items={e.events}/>
      {useCredit&&<PaymentAllocationDialog credit={e.credit?e:undefined} initial={e.id} site={e.site} id={e.party} supplier={e.supplier} close={()=>use(false)}/>}
    </SlideOverPanel>}
  </main>
}
