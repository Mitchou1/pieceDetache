import {check,day,entity,find,integer,now,user,type State,type Customer,type Supplier} from '../domain/model'
import {normalize} from '../domain/catalog'
import type {Terms,AccountEntry} from './types'
export const book=(s:State)=>{
  check(s.commerce?.version===2,'Migration commerciale requise')
  return s.commerce
}
export const base=(site:string,date=now())=>({...entity(),site,date,user})
export function terms(supplier=false):Terms{
  return {code:(supplier?'F-':'C-')+entity().id.slice(0,8).toUpperCase(),type:supplier?'Fournisseur':'Garage',legal:'',
    active:true,created:day(),phone:'',secondary:'',email:'',contact:'',street:'',city:'',region:'',zip:'',tax:'',
    registry:'',notes:'',tariff:'Public',discount:0,maxDiscount:100,limit:0,credit:true,days:30,preferred:'Espèces',
    lead:0,vehicles:[],initial:0}
}
export type Partner=Customer|Supplier
export function party(s:State,id:string,supplier=false):Partner{
  return supplier?find(s.suppliers,id):find(s.customers,id)
}
export function checkPartner(s:State,id:string,supplier=false){
  const row=party(s,id,supplier)
  check(row.terms?.active!==false,'Compte archivé')
  return row
}
export function validateCredit(s:State,id:string,amount:number){
  const c=find(s.customers,id),t=c.terms
  if(!amount||!t)return
  check(t.credit&&t.type!=='Client comptoir','Crédit interdit sur ce compte')
  check(!t.limit||c.balance+amount<=t.limit,'Plafond de crédit dépassé')
}
export function opening(s:State,id:string,supplier:boolean,site:string,amount:number){
  if(!amount)return
  const row:AccountEntry={...base(site),party:id,supplier,amount,remaining:amount,type:'Solde initial',credit:false,
    ref:'Ouverture',source:id,cancelled:false,due:day(),events:[]}
  book(s).entries.push(row)
}
export function saveParty(s:State,site:string,supplier:boolean,name:string,t:Terms,id=''){
  find(s.sites,site)
  const list:Partner[]=supplier?s.suppliers:s.customers
  check(name.trim()&&normalize(t.code),'Nom et code requis')
  check(!list.some(c=>c.id!==id&&normalize(c.terms?.code||'')===normalize(t.code)),'Code déjà utilisé')
  check(!t.email||/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.email),'E-mail invalide')
  for(const n of [t.limit,t.days,t.initial,t.lead])integer(n)
  for(const n of [t.discount,t.maxDiscount])check(n>=0&&n<=100,'Remise invalide')
  const fields={name:name.trim(),terms:structuredClone(t)}
  if(id){
    const old=party(s,id,supplier)
    check(!old.terms||old.terms.initial===t.initial,'Solde initial figé')
    Object.assign(old,fields)
    return old.id
  }
  const created={...entity(),...fields}
  if(supplier)s.suppliers.push(created)
  else s.customers.push({...created,balance:t.initial})
  opening(s,created.id,supplier,site,t.initial)
  return created.id
}
export function archive(s:State,id:string,supplier:boolean){
  const row=party(s,id,supplier)
  check(row.terms,'Fiche incomplète')
  row.terms.active=!row.terms.active
}
