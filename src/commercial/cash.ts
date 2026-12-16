import {check,find,integer,now,type State} from '../domain/model'
import {sum} from '../domain/finance'
import {book,base} from './parties'
export function session(s:State,site:string){
  return book(s).sessions.find(x=>x.site===site&&!x.closed)
}
export function openCash(s:State,site:string,opening:number){
  const b=book(s),register=b.registers.find(r=>r.site===site)
  check(register&&!session(s,site),'Dépôt invalide ou session déjà ouverte')
  const row={...base(site),register:register.id,opening:integer(opening),closed:'',counted:0,theoretical:0,reason:'',counts:{}}
  b.sessions.push(row)
  return row
}
export function cash(s:State,site:string,amount:number,type:string,note:string,source:string){
  integer(Math.abs(amount),1)
  const current=session(s,site)
  check(current,'Ouvrez une session de caisse pour les espèces.')
  const b=book(s)
  check(!b.cash.some(m=>m.source===source&&m.type===type),'Mouvement de caisse déjà enregistré')
  b.cash.push({...base(site),session:current.id,amount,type,note,source})
}
export function cashSummary(s:State,id:string){
  const b=book(s),row=find(b.sessions,id)
  const moves=b.cash.filter(m=>m.session===id)
  const income=sum(moves,m=>Math.max(0,m.amount)),out=sum(moves,m=>Math.max(0,-m.amount))
  const refund=sum(moves.filter(m=>m.type==='Remboursement'),m=>Math.max(0,-m.amount))
  return {moves,income,out,refund,theoretical:row.opening+income-out}
}
export function closeCash(s:State,id:string,counts:Record<string,number>,reason:string){
  const row=find(book(s).sessions,id)
  check(!row.closed,'Session déjà clôturée')
  const counted=integer(sum(Object.entries(counts),([key,n])=>{
    check(book(s).coins.includes(+key),'Coupure inconnue')
    return integer(n)*integer(+key,1)
  }))
  const {theoretical}=cashSummary(s,id)
  check(counted===theoretical||reason.trim(),'Justifiez l’écart de caisse')
  Object.assign(row,{counts:structuredClone(counts),counted,theoretical,reason,closed:now()})
}
