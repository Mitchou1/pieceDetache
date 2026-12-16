import {invoicePOS} from '../commercial/documents'
import {CustomerPicker} from '../commercial/shared'
import {useState} from 'react'
import {Modal} from '../ui'
import {useStore} from '../workspace'
import {methods,entity,label,stamp,find,type Payment,type Cart,type Sale} from '../domain/model'
import {sum,totals} from '../domain/finance'
import {checkout,turnover,reverse,realized} from '../domain/sales'
import {money} from '../service'
import {printSheet} from '../print'
import {PageHeader,DataTable,StatusBadge,SlideOverPanel,StatCard} from '../components'
import {inPeriod} from '../domain/report'

export function PaymentPanel({cart,close,done}:{cart:Cart;close:()=>void;done:(id:string)=>void}){
  const {s,run,busy}=useStore()
  const {total}=totals(cart,s.products)
  const [mode,select]=useState<Payment['method']>('Espèces'),[input,set]=useState(''),[parts,split]=useState<Payment[]>([])
  const paid=sum(parts,p=>p.amount),remaining=total-paid
  const amount=Math.round(Number(input.replace(',','.'))*1000)
  const [bank,write]=useState(''),[reference,code]=useState('')
  const current={...entity(),method:mode,amount,...(mode==='Chèque'?{bank,reference}:{})}
  const payments=amount?[...parts,current]:parts
  const credit=sum(payments,p=>p.method==='Crédit client'?p.amount:0)
  const left=remaining-amount
  const chequeOK=mode!=='Chèque'||!!(cart.customer&&reference.trim()&&bank.trim())
  const valid=chequeOK&&Number.isSafeInteger(amount)&&amount>=0&&total>0&&left<=0&&(!credit||!!cart.customer&&!left)&&(left===0||mode==='Espèces')
  async function finish(){
    if(await run('Vente enregistrée',(d,op)=>{checkout(d,op,cart,payments)},cart.id))done(cart.id)
  }
  return <Modal title="Paiement · simulation locale" close={close}>
    <div className="space-y-3">
      <div className="row"><h2>Total TTC</h2><strong className="text-xl">{money(total)}</strong></div>
      <div className="tools">{methods.map(m=><button className={mode===m?'primary':'secondary'} key={m} disabled={m==='Crédit client'&&!cart.customer} onClick={()=>{select(m);set(m==='Espèces'?'':String(remaining/1000))}}>{m}</button>)}</div>
      {mode==='Chèque'&&<><p>Client identifié, banque et référence requis.</p>
        <input className="field w-full" placeholder="Banque" value={bank} onChange={e=>write(e.target.value)}/>
        <input className="field w-full" placeholder="Référence du chèque" value={reference} onChange={e=>code(e.target.value)}/></>}
      {!cart.customer&&<p className="caption">Identifiez un client pour autoriser le crédit.</p>}
      {parts.map(p=><div className="row" key={p.id}>{p.method} · {money(p.amount)}<button className="link" onClick={()=>{split(parts.filter(x=>x.id!==p.id));set('')}}>Retirer</button></div>)}
      <label className="row">Montant<input autoFocus inputMode="decimal" aria-label="Montant du règlement" className="field w-40" value={input} onChange={e=>{if(/^\d{0,9}([.,]\d{0,3})?$/.test(e.target.value))set(e.target.value)}}/></label>
      {mode==='Espèces'&&<><div className="tools">{[5,10,20,50,100].map(n=><button key={n} className="secondary" onClick={()=>set(String((amount+1000*n)/1000))}>{n} DT</button>)}</div>
        <div className="grid grid-cols-3 gap-1">{'789456123,0⌫'.split('').map(k=><button className="secondary" key={k} onClick={()=>{
          const v=k==='⌫'?input.slice(0,-1):input+k
          if(/^\d{0,9}([.,]\d{0,3})?$/.test(v))set(v)
        }}>{k}</button>)}</div></>}
      <div className="tools"><button className="secondary" onClick={()=>set(String(remaining/1000))}>Montant exact</button>
        <button className="secondary" disabled={!chequeOK||!amount||left<=0} onClick={()=>{split([...parts,current]);set('')}}>Ajouter au paiement mixte</button></div>
      <p>Payé {money(paid+amount-credit)} · Crédit {money(credit)}</p>
      <p>Reste à répartir {money(Math.max(0,left))} · À rendre {money(Math.max(0,-left))}</p>
      <button className="primary w-full" disabled={busy||!valid} onClick={finish}>Valider la vente</button>
    </div>
  </Modal>
}
export function Ticket({sale,close}:{sale:Sale;close:()=>void}){
  const {s}=useStore()
  const rows=[
    [s.settings.company+' · '+label(s.sites,sale.site),stamp(sale.at),sale.number+' · '+sale.user,sale.customer?label(s.customers,sale.customer):'Client comptoir'],
    ...sale.lines.map(l=>[l.ref+' '+l.name,l.qty+' × '+money(l.price)+' · Remise '+l.discount+' %',money(l.total)]),
    ['Remise globale '+sale.discount+' %','HT '+money(sum(sale.lines,l=>l.net)),'TVA '+money(sum(sale.lines,l=>l.total-l.net)),'TTC '+money(sale.total)],
    ...sale.payments.map(p=>[p.method+' · '+money(p.amount)]),['Monnaie '+money(sale.change)],
    ...(sale.voided?[['ANNULÉ']]:turnover(sale)!==sale.total?[['Net après retour '+money(turnover(sale))]]:[])
  ]
  return <Modal title={'Ticket de démonstration · '+sale.number} close={close}>
    <div className="font-mono text-xs divide-y divide-line">{rows.map((r,i)=><div className="py-2" key={i}>{r.join(' · ')}</div>)}</div>
    <div className="tools">{['80 mm','A4'].map(f=><button key={f} className="secondary" onClick={()=>printSheet('DÉMONSTRATION · Non fiscal',rows,f)}>Imprimer {f}</button>)}
      <button className="primary" onClick={close}>Terminer</button></div>
  </Modal>
}
export function Sales(){
  const {s,site,filter,run,go}=useStore()
  const [partner,identify]=useState('')
  const [id,pick]=useState(''),[receipt,print]=useState(false),[q,set]=useState('')
  const sale=id?find(s.sales,id):null
  const [kind,period]=filter.split('|')
  const rows=s.sales.filter(v=>(!site||v.site===site)&&(kind!=='due'||v.due>0)&&(kind==='ticket'?v.number===period:!period||inPeriod(v.at,+period))&&
    (v.number+' '+label(s.customers,v.customer)).toLowerCase().includes(q.toLowerCase())).reverse()
  return <main className="page"><PageHeader title={kind==='due'?'Crédits & règlements':'Ventes & facturation'}/>
    <div className="stats"><StatCard name="Chiffre d’affaires TTC" value={money(sum(rows,turnover))}/><StatCard name="Marge" value={money(sum(rows,realized))}/><StatCard name="À encaisser" value={money(sum(rows,v=>v.due))}/></div>
    <input className="field" placeholder="Client ou ticket" value={q} onChange={e=>set(e.target.value)}/>
    <DataTable rows={rows} columns={[
      {name:'Ticket',cell:v=><button className="link" onClick={()=>pick(v.id)}>{v.number}</button>},
      {name:'Date',cell:v=>stamp(v.at),sort:v=>v.at},{name:'Client',cell:v=>v.customer?label(s.customers,v.customer):'Comptoir'},
      {name:'Total net TTC',cell:v=>money(turnover(v)),sort:turnover},{name:'Reste',cell:v=>money(v.due)},
      {name:'État',cell:v=><StatusBadge>{v.voided?'Annulé':v.due?'Crédit':'Réglée'}</StatusBadge>}
    ]}/>
    {sale&&<SlideOverPanel title={sale.number} close={()=>pick('')}>
      {s.commerce?.documents.some(d=>d.pos===sale.id)?
        <button className="primary" onClick={()=>go('Documents clients','open|'+s.commerce!.documents.find(d=>d.pos===sale.id)!.id)}>Voir la facture</button>:
        !sale.voided&&!sale.lines.some(l=>l.returned)&&<>
          {!sale.customer&&<CustomerPicker v={partner} set={identify}/>}
          <button className="primary" disabled={!sale.customer&&!partner} onClick={()=>run('Facture créée sans sortie supplémentaire',d=>{invoicePOS(d,sale.id,sale.customer||partner)})}>Transformer en facture</button>
        </>}
      {sale.lines.map(l=><div className="row card p-4 flex-wrap" key={l.id}>{l.name} · {l.qty-l.returned} × {money(l.price)}
        <button className="secondary" disabled={l.qty===l.returned} onClick={()=>{
          const n=prompt('Quantité à retourner','1')
          if(n)void run('Retour enregistré',(d,op)=>reverse(d,op,id,l.id,+n))
        }}>Retour client</button></div>)}
      <button className="secondary" onClick={()=>print(true)}>Voir et imprimer le ticket</button>
      <button className="secondary" disabled={sale.voided} onClick={()=>{if(confirm('Annuler la vente et réintégrer les unités restantes ?'))void run('Annulation enregistrée',(d,op)=>reverse(d,op,id))}}>Annuler la vente</button>
      {receipt&&<Ticket sale={sale} close={()=>print(false)}/>}
    </SlideOverPanel>}
  </main>
}
