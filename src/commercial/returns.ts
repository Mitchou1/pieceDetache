import {find,check,integer,now,entity,type State} from '../domain/model'
import {ratio,sum} from '../domain/finance'
import {StockService} from '../domain/stock'
import {base,book} from './parties'
import {documents,validated,saveDocument,createDocument,remaining} from './documents'
import {PaymentAllocationService} from './ledger'
import {destinations,treatments,type CustomerReturn} from './types'

export function acceptReturn(s:State,op:string,input:Pick<CustomerReturn,'document'|'line'|'qty'|'reason'|'destination'|'treatment'>){
  const b=book(s),d=find(documents(s),input.document),l=find(d.lines,input.line)
  const supplier=d.kind==='FF'
  check(validated(d)&&(supplier||d.kind==='FA')&&input.reason.trim(),'Facture ou motif manquant')
  check(destinations.includes(input.destination)&&treatments.includes(input.treatment),'Traitement inconnu')
  const qty=integer(input.qty,1)
  check(qty<=remaining(s,d,l),'Quantité déjà compensée')
  check(!supplier||input.destination==='Retour fournisseur','Destination fournisseur obligatoire')
  check(!supplier||l.movement,'Le retour fournisseur exige une réception liée')
  check(supplier||l.movement||d.pos,'Cette facture ne comporte pas de remise physique')
  const row={...input,...base(d.site),credit:'',events:[now()+' · Acceptation · '+input.reason]}
  const engine=new StockService(s,op)
  if(supplier)engine.returnPurchase(l.movement,qty,input.reason)
  else if(row.destination==='Disponible')engine.move(d.site,l.product,'CUSTOMER_RETURN',qty,row.reason,d.number,l.cost)
  row.events.push(now()+' · '+(supplier?'Sortie fournisseur':row.destination))
  const av=createDocument(s,supplier?'AF':'AV',d.site,d.party)
  av.lines=[{...l,...entity(),source:d.id,sourceLine:l.id,qty,fees:ratio(l.fees,qty,l.qty),reservation:''}]
  const credit=saveDocument(s,op,av,true)
  row.credit=credit.id
  row.events.push(now()+' · '+credit.number+' · '+row.treatment)
  const c=b.entries.find(e=>e.source===credit.id)!
  const service=new PaymentAllocationService(s)
  if(row.treatment==='Réduction de dette'){
    const debt=b.entries.find(e=>e.source===(d.pos||d.id)&&!e.credit)
    check(debt&&debt.remaining,'Aucune dette sur cette facture')
    service.allocate(c.id,{[debt.id]:Math.min(c.amount,debt.remaining)})
  }
  if(row.treatment==='Remboursement')service.refund(c.id,c.remaining,row.id)
  b.returns.push(row)
  return row
}
export function releaseQuarantine(s:State,op:string,id:string,destination:string){
  const r=find(book(s).returns,id)
  check(r.destination==='Quarantaine'&&['Disponible','Endommagé','Retour fournisseur'].includes(destination),'Destination interdite')
  const l=find(find(documents(s),r.document).lines,r.line)
  if(destination==='Disponible')new StockService(s,op).move(r.site,l.product,'CUSTOMER_RETURN',r.qty,'Libération de quarantaine',r.id,l.cost)
  r.destination=destination;r.events.push(now()+' · '+destination)
}
export function receivedBack(s:State,line:string){
  return sum(book(s).returns.filter(r=>r.line===line&&r.destination==='Disponible'),r=>r.qty)
}
