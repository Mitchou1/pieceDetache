import {check,day,entity,find,integer,now,type Payment,type State,type Sale} from '../domain/model'
import {sum} from '../domain/finance'
import {base,book,party} from './parties'
import {cash} from './cash'
import type {AccountEntry,Cheque} from './types'
export const plusDays=(date:string,n:number)=>new Date(Date.parse(date.slice(0,10))+86400000*n).toISOString().slice(0,10)
export function outstanding(s:State,id:string,site=''){
  const rows=book(s).entries.filter(e=>!e.cancelled&&e.party===id&&(!site||site===e.site))
  const debt=sum(rows.filter(e=>!e.credit),e=>e.remaining)
  const credit=sum(rows.filter(e=>e.credit),e=>e.remaining)
  return {rows,debt,credit,balance:debt-credit}
}
export function sync(s:State,id:string){
  const customer=s.customers.find(c=>c.id===id)
  if(customer)customer.balance=outstanding(s,id).balance
}
export function entry(s:State,site:string,id:string,supplier:boolean,type:AccountEntry['type'],amount:number,source:string,ref:string,due:string,date=now()){
  const b=book(s)
  find(s.sites,site);party(s,id,supplier)
  check(!b.entries.some(e=>e.source===source&&e.type===type),'Écriture déjà enregistrée')
  const row:AccountEntry={...base(site,date),party:id,supplier,type,amount:integer(amount,1),remaining:amount,source,ref,due,
    credit:['Règlement','Avoir'].includes(type),cancelled:false,events:[date+' · '+type]}
  b.entries.push(row);sync(s,id)
  return row
}
function syncDebt(s:State,d:AccountEntry){
  if(d.type==='POS')find(s.sales,d.source).due=d.remaining
  sync(s,d.party)
}
export function uniqueCheque(s:State,bank='',ref=''){
  const key=(v:string)=>v.trim().toUpperCase()
  check(key(bank)&&key(ref),'Banque et référence requises')
  check(!book(s).cheques.some(c=>key(c.ref)===key(ref)&&key(c.bank)===key(bank)),'Chèque déjà saisi')
}
export class PaymentAllocationService {
  constructor(private s:State){}
  allocate(creditId:string,manual?:Record<string,number>){
    const s=this.s,b=book(s),c=find(b.entries,creditId)
    check(c.credit&&!c.cancelled&&c.remaining,'Crédit indisponible')
    const debts=b.entries.filter(d=>!d.credit&&!d.cancelled&&d.party===c.party&&d.supplier===c.supplier&&d.remaining)
      .sort((a,b)=>a.date.localeCompare(b.date))
    if(manual)for(const [id,n] of Object.entries(manual)){
      const debt=debts.find(d=>d.id===id)
      check(debt&&integer(n)<=debt.remaining,'Affectation non autorisée ou supérieure au solde')
    }
    check(!manual||sum(Object.values(manual),n=>n)<=c.remaining,'Montant affecté supérieur au disponible')
    for(const d of debts){
      const n=manual?manual[d.id]||0:Math.min(c.remaining,d.remaining)
      if(!n)continue
      c.remaining-=n;d.remaining-=n
      b.allocations.push({...base(c.site),credit:c.id,debt:d.id,amount:n,cancelled:false})
      const note=now()+' · '+n+' millimes · '+c.ref+' → '+d.ref
      c.events.push(note);d.events.push(note);syncDebt(s,d)
    }
  }
  pay(site:string,id:string,supplier:boolean,amount:number,method:Payment['method'],op:string,manual?:Record<string,number>,instrument?:Pick<Cheque,'bank'|'ref'|'expected'|'notes'>){
    const s=this.s,b=book(s)
    check(method!=='Crédit client','Une dette ne constitue pas un règlement')
    if(method==='Chèque'){
      check(instrument&&instrument.ref.trim()&&instrument.bank.trim(),'Banque et référence requises')
      uniqueCheque(s,instrument.bank,instrument.ref)
    }
    const c=entry(s,site,id,supplier,'Règlement',amount,op,'REG-'+(b.entries.length+1),day())
    c.payment={...entity(),amount,method}
    if(method==='Espèces')cash(s,site,supplier?-amount:amount,'Règlement',c.ref,c.id)
    if(method==='Chèque'&&instrument)b.cheques.push({...base(site),...instrument,entry:c.id,status:'Enregistré',events:[now()+' · Enregistré']})
    this.allocate(c.id,manual)
    return c
  }
  refund(id:string,amount:number,op:string){
    const s=this.s,b=book(s),credit=find(b.entries,id)
    check(credit.credit&&!credit.cancelled&&integer(amount,1)<=credit.remaining,'Montant non disponible')
    check(!b.cheques.some(c=>c.entry===id&&c.status!=='Encaissé'),'Chèque non encaissé')
    if(credit.type==='Avoir'){
      const av=find(b.documents,credit.source)
      const origin=find(b.documents,av.lines[0].source)
      const debt=b.entries.find(e=>e.source===(origin.pos||origin.id)&&!e.credit)
      check(!debt?.remaining,'Soldez la facture avec l’avoir avant de rembourser le reliquat')
    }
    const d=entry(s,credit.site,credit.party,credit.supplier,'Remboursement',amount,op,'RMB-'+(b.entries.length+1),day())
    this.allocate(id,{[d.id]:amount})
    cash(s,d.site,d.supplier?amount:-amount,'Remboursement',credit.ref,d.id)
  }
  reverse(id:string,reason:string,cheque=false){
    const s=this.s,b=book(s),c=find(b.entries,id)
    check(c.payment&&!c.cancelled&&reason.trim(),'Règlement annulé ou motif manquant')
    check(c.payment.method!=='Chèque'||cheque,'Utilisez le suivi du chèque')
    const allocations=b.allocations.filter(a=>a.credit===id&&!a.cancelled)
    check(!allocations.some(a=>find(b.entries,a.debt).type==='Remboursement'),'Crédit déjà remboursé')
    if(c.payment.method==='Espèces')cash(s,c.site,c.supplier?c.amount:-c.amount,'Annulation',reason,c.id)
    for(const a of allocations){
      const d=find(b.entries,a.debt)
      d.remaining+=a.amount;a.cancelled=true
      d.events.push(now()+' · Compensation '+c.ref);syncDebt(s,d)
    }
    c.remaining=0;c.cancelled=true;c.events.push(now()+' · Annulation · '+reason)
    sync(s,c.party)
  }
}
export function posDebt(s:State,v:Sale){
  if(!v.due)return
  const days=find(s.customers,v.customer).terms?.days||0
  return entry(s,v.site,v.customer,false,'POS',v.due,v.id,v.number,plusDays(day(v.at),days),v.at)
}
export function age(d:AccountEntry,date=day()){
  const days=(Date.parse(date)-Date.parse(d.due))/86400000
  return days<=0?'Non échu':days<=30?'1–30 j':days<=60?'31–60 j':days<=90?'61–90 j':'> 90 j'
}
export function paymentStatus(e?:AccountEntry){
  if(!e)return '—'
  if(e.cancelled)return 'Annulé'
  if(e.credit&&e.remaining)return 'Crédit disponible'
  if(!e.remaining)return 'Réglé'
  if(e.due<day())return 'En retard'
  return e.remaining===e.amount?'Non réglé':'Partiellement réglé'
}
