import {day,check,find,type State,type Sale} from '../domain/model'
import {sum} from '../domain/finance'
import {cash} from './cash'
import {book,base} from './parties'
import {uniqueCheque,posDebt,entry,plusDays,PaymentAllocationService,sync} from './ledger'
export function registerPOS(s:State,v:Sale){
  const b=book(s)
  const amount=sum(v.payments.filter(p=>p.method==='Espèces'),p=>p.amount)-v.change
  if(amount)cash(s,v.site,amount,'Vente',v.number,v.id)
  const cheques=v.payments.filter(p=>p.method==='Chèque')
  if(cheques.length)check(v.customer,'Identifiez le client pour le suivi du chèque')
  const initial=v.due
  v.due+=sum(cheques,p=>p.amount)
  const debt=posDebt(s,v)
  if(debt)for(const payment of cheques){
    uniqueCheque(s,payment.bank,payment.reference)
    const c=entry(s,v.site,v.customer,false,'Règlement',payment.amount,payment.id,v.number+' · Chèque',day())
    c.payment=payment
    b.cheques.push({...base(v.site),entry:c.id,bank:payment.bank||'À renseigner',ref:payment.reference||payment.id,
      expected:plusDays(day(),b.chequeDays),notes:v.number,status:'Enregistré',events:[v.number]})
    new PaymentAllocationService(s).allocate(c.id,{[debt.id]:c.amount})
  }
  check(v.due===initial,'Erreur de rapprochement POS')
}
export function checkReversal(s:State,v:Sale){
  check(!book(s).documents.some(d=>d.pos===v.id),'Ticket facturé. Utilisez Retours & avoirs.')
  const debt=book(s).entries.find(e=>e.source===v.id)
  if(debt)check(debt.amount===debt.remaining,'Annulez les règlements affectés ou utilisez un avoir')
}
export function reconcileReversal(s:State,v:Sale,amount:number,op:string){
  const debt=book(s).entries.find(e=>e.source===v.id)
  if(debt){
    debt.remaining=v.due;debt.amount=v.due
    debt.events.push('Retour ou annulation · '+op)
    sync(s,v.customer)
  }
  const paid=sum(v.payments.filter(p=>p.method==='Espèces'),p=>p.amount)-v.change
  const refunded=sum(book(s).cash.filter(m=>m.note===v.number&&m.type==='Remboursement'),m=>-m.amount)
  if(amount&&paid>refunded)cash(s,v.site,-Math.min(amount,paid-refunded),'Remboursement',v.number,op)
}
