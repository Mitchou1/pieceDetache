import {check,day,find,integer,type State,type Product,type Cart} from '../domain/model'
import {discount,net,percent} from '../domain/finance'
import {balance,value} from '../domain/stock'
import {book} from './parties'
import type {CustomerPriceList} from './types'
export function saveRule(s:State,r:CustomerPriceList){
  integer(r.qty,1);integer(r.price)
  check(r.company===s.company&&r.discount>=0&&r.discount<=100&&(!r.start||!r.end||r.start<=r.end),'Conditions invalides')
  check(!r.price||r.product&&!r.discount,'Un prix spécifique exige un produit et exclut une remise')
  if(r.customer)find(s.customers,r.customer)
  if(r.product)find(s.products,r.product)
  if(r.category)find(s.categories,r.category)
  if(r.brand)find(s.brands,r.brand)
  const b=book(s)
  b.rules=b.rules.filter(x=>x.id!==r.id).concat(structuredClone(r))
}
export function tariff(s:State,p:Product,id:string,qty:number,date=day()){
  const t=id?find(s.customers,id).terms:undefined
  const tier=t?.tariff||'Comptoir'
  const rank=(r:CustomerPriceList)=>Number(!!r.customer)*8+Number(!!r.product)*4+Number(!!r.brand)*2+Number(!!r.category)
  const rule=(s.commerce?.rules||[]).filter(r=>(r.customer?r.customer===id:r.tariff===tier)&&r.qty<=qty&&
    (!r.product||r.product===p.id)&&(!r.brand||r.brand===p.brand)&&(!r.category||r.category===p.category)&&
    (!r.start||r.start<=date)&&(!r.end||r.end>=date)).reverse().sort((a,b)=>rank(b)-rank(a)||b.qty-a.qty)[0]
  if(rule)return {price:rule.price||discount(p.price,rule.discount),priceOrigin:(rule.customer?'Client':tier)+' · '+(rule.price?'prix fixe':rule.discount+' %')+' dès '+rule.qty}
  if(t?.discount)return {price:discount(p.price,t.discount),priceOrigin:'Client · '+t.discount+' %'}
  if(t&&['Garage','Revendeur','Grossiste'].includes(tier)&&p.pro)return {price:p.pro,priceOrigin:tier+' · pro'}
  return {price:p.price,priceOrigin:'Public'}
}
export function reprice(s:State,c:Cart){
  return {...c,lines:c.lines.map(l=>({...l,...tariff(s,find(s.products,l.product),c.customer,l.qty)}))}
}
export function priceWarning(s:State,site:string,id:string,p:Product,price:number){
  const max=id?find(s.customers,id).terms?.maxDiscount??100:100
  const cost=value(1,balance(s,site,p.id).average)
  return [net(price,p.vat)<cost?'Marge négative':'',percent(p.price-price,p.price)>max?'Remise au-delà du seuil autorisé':''].filter(Boolean).join(' · ')
}
