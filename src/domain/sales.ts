import {registerPOS,checkReversal,reconcileReversal} from '../commercial/pos'
import {checkPartner,validateCredit} from '../commercial/parties'
import {entity,integer,find,check,user,now,methods,type Cart,type State,type Payment,type Sale} from './model'
import {totals,sum,ratio} from './finance'
import {StockService,available,balance,value} from './stock'
export const basket=(site:string):Cart=>({...entity(),site,customer:'',discount:0,lines:[]})
export function add(s:State,cart:Cart,id:string){
  const p=find(s.products,id)
  const line=cart.lines.find(l=>l.product===id)
  check(p.active&&available(balance(s,cart.site,id))>(line?.qty||0),'Article indisponible')
  if(line)line.qty++
  else cart.lines.push({...entity(),product:id,qty:1,discount:0,price:p.price})
}
export function hold(s:State,c:Cart){
  check(c.company===s.company&&c.lines.length&&!s.sales.some(v=>v.id===c.id),'Panier vide ou déjà vendu')
  s.held=s.held.filter(h=>h.id!==c.id).concat(structuredClone(c))
}
export const realized=(sale:Sale)=>sum(sale.lines,l=>ratio(l.net,l.qty-l.returned,l.qty)-value(l.qty-l.returned,l.cost))
export const turnover=(sale:Sale)=>sum(sale.lines,l=>ratio(l.total,l.qty-l.returned,l.qty))
export function checkout(s:State,op:string,c:Cart,payments:Payment[],at=now()){
  check(c.company===s.company&&c.lines.length&&!s.sales.some(v=>v.id===c.id),'Panier vide ou déjà vendu')
  find(s.sites,c.site)
  if(c.customer)checkPartner(s,c.customer)
  const {lines,total}=totals(c,s.products)
  integer(total,1)
  for(const l of lines){
    const p=find(s.products,l.product)
    check(p.active&&l.company===s.company&&integer(l.qty,1)&&integer(l.price,1)&&l.total>=p.floor*l.qty,'Article inactif ou prix inférieur au minimum')
  }
  for(const p of payments)check(methods.includes(p.method)&&p.company===s.company&&integer(p.amount,1),'Règlement invalide')
  const due=sum(payments,p=>p.method==='Crédit client'?p.amount:0)
  const cash=sum(payments,p=>p.method==='Espèces'?p.amount:0)
  const change=sum(payments,p=>p.amount)-total
  check(change>=0&&change<=cash&&(!due||!change),'Montant à régler incorrect')
  check(!due||c.customer,'Crédit interdit au client comptoir')
  if(due)validateCredit(s,c.customer,due)
  const stock=new StockService(s,op,at)
  const number='TC-'+String(s.sales.length+1).padStart(6,'0')
  const sale:Sale={...c,at,user,total,number,payments:structuredClone(payments),due,change,voided:false,
    lines:lines.map(l=>{
      const cost=balance(s,c.site,l.product).average
      stock.move(c.site,l.product,'SALE',-l.qty,'Vente comptoir',number)
      return {...l,cost,returned:0}
    })}
  s.sales.push(sale)
  if(s.commerce)registerPOS(s,sale)
  else if(due)find(s.customers,c.customer).balance+=due
  s.held=s.held.filter(h=>h.id!==c.id)
  return sale
}
export function reverse(s:State,op:string,id:string,lineId?:string,quantity?:number){
  const sale=find(s.sales,id)
  check(!sale.voided,'Vente déjà annulée')
  const stock=new StockService(s,op)
  if(s.commerce)checkReversal(s,sale)
  const before=turnover(sale)
  for(const line of lineId?[find(sale.lines,lineId)]:sale.lines){
    const left=line.qty-line.returned
    if(!left&&!lineId)continue
    const qty=integer(quantity??left,1)
    check(qty<=left,'Quantité déjà retournée')
    stock.move(sale.site,line.product,lineId?'CUSTOMER_RETURN':'SALE_REVERSAL',qty,lineId?'Retour client':'Annulation',sale.number,line.cost)
    line.returned+=qty
  }
  const reduction=Math.min(sale.due,before-turnover(sale))
  if(reduction)find(s.customers,sale.customer).balance-=reduction
  sale.due-=reduction
  if(s.commerce)reconcileReversal(s,sale,before-turnover(sale)-reduction,op)
  sale.voided=!lineId||sale.lines.every(l=>l.qty===l.returned)
}
