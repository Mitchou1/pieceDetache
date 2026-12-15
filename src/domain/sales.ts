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
