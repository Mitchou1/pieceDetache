import {day,find,check,integer,now,type State} from '../domain/model'
import {book,base} from './parties'
import {cash} from './cash'
import {PaymentAllocationService} from './ledger'
import type {Cheque,Expense} from './types'
export function transitionCheque(s:State,id:string,status:Cheque['status']){
  const c=find(book(s).cheques,id)
  const paths:Record<Cheque['status'],string[]>={
    'Enregistré':['À présenter','Présenté','Annulé','Rejeté'],'À présenter':['Présenté','Annulé','Rejeté'],
    'Présenté':['Encaissé','Rejeté','Annulé'],'Encaissé':['Rejeté'],'Annulé':[],'Rejeté':[]
  }
  check(paths[c.status].includes(status),'Transition interdite')
  if(['Rejeté','Annulé'].includes(status))new PaymentAllocationService(s).reverse(c.entry,status,true)
  if(status==='Encaissé')c.cleared=now()
  c.status=status;c.events.push(now()+' · '+status)
}
export function expense(s:State,site:string,input:Pick<Expense,'category'|'amount'|'note'|'method'|'attachment'|'recurring'>,parent=''){
  const b=book(s)
  find(s.sites,site);find(b.categories,input.category);integer(input.amount,1)
  const month=day().slice(0,7)
  if(parent){
    const initial=find(b.expenses,parent)
    check(initial.recurring&&initial.site===site&&day(initial.date).slice(0,7)<month&&!b.expenses.some(x=>x.parent===parent&&day(x.date).startsWith(month)),'Échéance déjà enregistrée ou non atteinte')
  }
  const row={...input,...base(site),parent}
  if(input.method==='Espèces')cash(s,site,-input.amount,'Dépense',input.note,row.id)
  b.expenses.push(row)
  return row
}
