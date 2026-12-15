import {day,label,type State} from './model'
import {realized,turnover} from './sales'
import {sum,ratio,percent} from './finance'
import {alerts,value,atSite} from './stock'

export function inPeriod(at:string,period:number){
  const today=day(),d=day(at)
  const monday=(new Date(today).getUTCDay()+6)%7
  const back=(days:number)=>new Date(Date.parse(today)-days*86400000).toISOString().slice(0,10)
  return [d===today,d===back(1),d>=back(monday)&&d<=today,d.startsWith(today.slice(0,7)),d.startsWith(today.slice(0,4))][period]
}
export const money=(n:number)=>(n/1000).toLocaleString('fr-FR',{minimumFractionDigits:3,maximumFractionDigits:3})+' TND'
export function report(s:State,site:string,period:number){
  const local=(r:{site:string})=>!site||r.site===site
  const history=s.sales.filter(v=>local(v)&&!v.voided)
  const sales=history.filter(v=>inPeriod(v.at,period)).reverse()
  const revenue=sum(sales,turnover),margin=sum(sales,realized)
  const ht=sum(sales,v=>sum(v.lines,l=>ratio(l.net,l.qty-l.returned,l.qty)))
  const credits=history.filter(v=>v.due)
  const issues=alerts(s,site)
  const missing=issues.filter(a=>a.status==='Rupture').length
  const stock=sum(Object.values(s.stock).filter(local),b=>value(b.qty,b.average))
  const invoices=sales.map(v=>[v.number,v.customer?label(s.customers,v.customer):'Client comptoir',money(turnover(v)),v.due?'Crédit':'Réglée'])
  const moves=s.moves.filter(local)
  const purchases=moves.filter(m=>m.type==='PURCHASE_RECEIPT')
  const trend=Array.from({length:6},(_,i)=>{
    const date=new Date(day())
    date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()-5+i)
    const key=date.toISOString().slice(0,7)
    const monthly=history.filter(v=>day(v.at).startsWith(key))
    date.setUTCFullYear(date.getUTCFullYear()-1)
    const previous=date.toISOString().slice(0,7)
    return {label:date.toLocaleDateString('fr',{month:'short',timeZone:'UTC'}),value:sum(monthly,turnover),
      buying:sum(purchases.filter(m=>day(m.at).startsWith(key)),m=>value(m.delta,m.cost)),margin:sum(monthly,realized),
      previous:sum(history.filter(v=>day(v.at).startsWith(previous)),turnover)}
  })
  const sold=new Map<string,number>()
  for(const v of sales)for(const l of v.lines)sold.set(l.product,(sold.get(l.product)||0)+l.qty-l.returned)
  const demands=s.demands.filter(local).reverse()
  const transit=s.transfers.filter(t=>local(t)&&['Partiel','En transit'].includes(t.status))
  const moving=sum(transit,t=>sum(t.items,i=>i.qty-i.received))
  const panels:Record<string,string[][]>={
    'Dernières ventes':invoices,
    'Produits les plus vendus':[...sold].sort((a,b)=>b[1]-a[1]).map(([id,n])=>[label(s.products,id),'Quantité nette',n+' u.']),
    'Stocks critiques':issues.map(a=>[label(s.products,a.product),'Disponible · '+a.available,a.status]),
    'Derniers mouvements':moves.slice(-4).reverse().map(m=>[label(s.products,m.product),m.type,String(m.delta)]),
    'Demandes non satisfaites':demands.map(d=>[d.name,d.reason,d.qty+' u.']),
    'Échéances à venir':credits.map(v=>[label(s.customers,v.customer),v.number+' · Sans échéance fixée',money(v.due)])
  }
  const breakdown=s.categories.filter(c=>!c.parent).map(c=>[c.name,'Valeur physique',money(sum(s.products.filter(p=>p.category===c.id),p=>{
    const b=atSite(s,site,p.id);return value(b.qty,b.average)
  }))])
  return {revenue,stock,margin,rate:percent(margin,ht),due:sum(credits,v=>v.due),credits:credits.length,issues:issues.length,missing,
    critical:issues.length-missing,active:s.products.filter(p=>p.active).length,count:sales.length,trend,panels,invoices,breakdown,moving,
    open:demands.filter(d=>d.result==='Ouverte').length}
}
