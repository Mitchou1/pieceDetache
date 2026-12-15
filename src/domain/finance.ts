import {integer,check,type Product,type Cart} from './model'
export function ratio(amount:number,factor:number,denominator:number){
  integer(amount);integer(factor);integer(denominator,1)
  return integer(Number((BigInt(amount)*BigInt(factor)+BigInt(Math.floor(denominator/2)))/BigInt(denominator)))
}
export const percent=(n:number,d:number)=>d?Math.round(10000*n/d)/100:0
export function discount(value:number,rate:number){
  check(Number.isFinite(rate)&&rate>=0&&rate<=100,'Remise hors limites')
  return ratio(value,10000-Math.round(rate*100),10000)
}
export const net=(ttc:number,vat:number)=>ratio(ttc,10000,10000+Math.round(vat*100))
export const gross=(ht:number,vat:number)=>ratio(ht,10000+Math.round(vat*100),10000)
export const cost=(p:Product)=>discount(p.gross,p.discount)+p.fees
export const margin=(p:Product)=>percent(net(p.price,p.vat)-cost(p),cost(p))
export const markup=(p:Product)=>percent(net(p.price,p.vat)-cost(p),net(p.price,p.vat))
export const sum=<T>(rows:T[],value:(r:T)=>number)=>rows.reduce((n,r)=>n+value(r),0)
export function totals(cart:Cart,products:Product[]){
  const lines=cart.lines.map(l=>{
    const p=products.find(p=>p.id===l.product)
    check(p,'Produit introuvable')
    const total=discount(discount(l.price*l.qty,l.discount),cart.discount)
    return {...l,total,net:net(total,p.vat),vat:p.vat,ref:p.ref,name:p.name}
  })
  const total=integer(sum(lines,l=>l.total)),ht=integer(sum(lines,l=>l.net))
  return {lines,total,ht,tax:total-ht}
}
