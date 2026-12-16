import {analytics,facts} from '../commercial/analytics'
import {day,label,type State} from './model'
import {realized,turnover} from './sales'
import {sum,ratio,percent} from './finance'
import {alerts,value,productValue} from './stock'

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
  const metrics=analytics(s,site,at=>inPeriod(at,period))
  const all=facts(s,site)
  const {revenue,margin}=metrics
  const ht=metrics.ht
  const credits=history.filter(v=>v.due)
  const issues=alerts(s,site)
  const missing=issues.filter(a=>a.status==='Rupture').length
  const stock=sum(Object.values(s.stock).filter(local),b=>value(b.qty,b.average))
  const invoices=sales.map(v=>[v.number,v.customer?label(s.customers,v.customer):'Client comptoir',money(turnover(v)),v.due?'Crédit':'Réglée'])
  const bills=s.commerce?.documents.filter(d=>d.kind==='FA'&&!d.pos&&d.status==='Validé'&&local(d)&&inPeriod(d.date,period))||[]
  for(const d of bills){
    const due=s.commerce?.entries.find(e=>e.source===d.id)?.remaining
    invoices.unshift([d.number,d.partyName,money(d.total),due?'Crédit':'Réglée'])
  }
  const dates=new Map([...sales.map(v=>[v.number,v.at] as const),...bills.map(d=>[d.number,d.date] as const)])
  invoices.sort((a,b)=>(dates.get(b[0])||'').localeCompare(dates.get(a[0])||''))
  const moves=s.moves.filter(local)
  const purchases=moves.filter(m=>m.type==='PURCHASE_RECEIPT')
  const trend=Array.from({length:6},(_,i)=>{
    const date=new Date(day())
    date.setUTCDate(1);date.setUTCMonth(date.getUTCMonth()-5+i)
    const key=date.toISOString().slice(0,7)
    const monthly=all.filter(v=>day(v.date).startsWith(key))
    date.setUTCFullYear(date.getUTCFullYear()-1)
    const previous=date.toISOString().slice(0,7)
    return {label:date.toLocaleDateString('fr',{month:'short',timeZone:'UTC'}),value:sum(monthly,v=>v.total),
      buying:sum(purchases.filter(m=>day(m.at).startsWith(key)),m=>value(m.delta,m.cost)),margin:sum(monthly,v=>v.net-v.cost),
      previous:sum(all.filter(v=>day(v.date).startsWith(previous)),v=>v.total)}
  })
  const sold=new Map<string,number>()
  for(const l of metrics.rows)sold.set(l.product,(sold.get(l.product)||0)+l.qty)
  const demands=s.demands.filter(local).reverse()
  const transit=s.transfers.filter(t=>local(t)&&['Partiel','En transit'].includes(t.status))
  const moving=sum(transit,t=>sum(t.items,i=>i.qty-i.received))
  const panels:Record<string,string[][]>={
    'Dernières ventes':invoices,
    'Produits les plus vendus':[...sold].sort((a,b)=>b[1]-a[1]).map(([id,n])=>[label(s.products,id),'Quantité nette',n+' u.']),
    'Stocks critiques':issues.map(a=>[label(s.products,a.product),'Disponible · '+a.available,a.status]),
    'Derniers mouvements':moves.slice(-4).reverse().map(m=>[label(s.products,m.product),m.type,String(m.delta)]),
    'Demandes non satisfaites':demands.map(d=>[d.name,d.reason,d.qty+' u.']),
    'Créances clients':s.commerce?metrics.claims.map(e=>[label(s.customers,e.party),e.ref+' · '+e.due,money(e.remaining)]):credits.map(v=>[label(s.customers,v.customer),v.number+' · Sans échéance fixée',money(v.due)])
  }
  const breakdown=s.categories.filter(c=>!c.parent).map(c=>[c.name,'Valeur physique',money(sum(s.products.filter(p=>p.category===c.id),p=>{
    return productValue(s,site,p.id)
  }))])
  return {revenue,stock,margin,rate:percent(margin,ht),metrics,due:s.commerce?metrics.due:sum(credits,v=>v.due),credits:s.commerce?metrics.claims.length:credits.length,issues:issues.length,missing,
    critical:issues.length-missing,active:s.products.filter(p=>p.active).length,count:sales.length+bills.length,trend,panels,invoices,breakdown,moving,
    open:demands.filter(d=>d.result==='Ouverte').length}
}
