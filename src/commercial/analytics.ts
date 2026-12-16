import {day,label,type State} from '../domain/model'
import {sum,ratio,percent} from '../domain/finance'
import {value} from '../domain/stock'
import {turnover} from '../domain/sales'
import {age,outstanding} from './ledger'
import {cashSummary} from './cash'
export interface Fact {
  site:string;date:string;user:string;party:string;product:string;ref:string;qty:number;net:number;total:number;cost:number;kind:string
}
export function facts(s:State,site='',category='',seller=''){
  const rows:Fact[]=[]
  const allowed=new Set(s.products.filter(p=>!category||p.category===category).map(p=>p.id))
  for(const v of s.sales){
    if(v.voided||site&&v.site!==site||seller&&seller!==v.user)continue
    for(const l of v.lines){
      if(!allowed.has(l.product))continue
      const qty=l.qty-l.returned
      rows.push({site:v.site,date:v.at,user:v.user,party:v.customer,product:l.product,ref:v.number,kind:'POS',qty,
        net:ratio(l.net,qty,l.qty),total:ratio(l.total,qty,l.qty),cost:value(qty,l.cost)})
    }
  }
  const b=s.commerce
  if(b)for(const d of b.documents){
    if(d.status!=='Validé'||d.pos||!['FA','AV'].includes(d.kind)||site&&d.site!==site||seller&&d.user!==seller)continue
    const sign=d.kind==='FA'?1:-1
    for(const l of d.lines){
      if(!allowed.has(l.product))continue
      const returned=b.returns.some(r=>r.credit===d.id&&r.destination==='Disponible')
      rows.push({site:d.site,date:d.date,user:d.user,party:d.party,product:l.product,ref:d.number,kind:d.kind,
        qty:sign*l.qty,net:sign*l.net,total:sign*l.total,cost:sign===1||returned?sign*value(l.qty,l.cost):0})
    }
  }
  return rows
}
export function analytics(s:State,site:string,include:(date:string)=>boolean,category='',seller=''){
  const b=s.commerce
  const local=(r:{site:string})=>!site||site===r.site
  const rows=facts(s,site,category,seller).filter(r=>include(r.date))
  const ht=sum(rows,r=>r.net),cost=sum(rows,r=>r.cost),margin=ht-cost
  const expenses=b?.expenses.filter(e=>local(e)&&include(e.date))||[]
  const charges=sum(expenses,e=>e.amount)
  const entries=b?.entries.filter(e=>local(e)&&!e.cancelled)||[]
  const open=entries.filter(e=>!e.credit&&e.remaining)
  const debts=open.filter(e=>e.supplier),claims=open.filter(e=>!e.supplier)
  const credit=sum(entries.filter(e=>e.credit),e=>e.remaining)
  const collections:Record<string,number>={}
  function collect(method:string,n:number){collections[method]=(collections[method]||0)+n}
  for(const sale of s.sales.filter(v=>!v.voided&&local(v)&&include(v.at))){
    for(const p of sale.payments)if(!['Crédit client','Chèque'].includes(p.method))collect(p.method,p.amount)
    if(sale.change)collect('Espèces',-sale.change)
  }
  for(const e of entries){
    if(e.supplier||!e.payment)continue
    const cheque=b?.cheques.find(c=>c.entry===e.id)
    if(e.payment.method==='Chèque'&&cheque?.status!=='Encaissé')continue
    if(include(cheque?.cleared||e.date))collect(e.payment.method,e.amount)
  }
  const cash=sum(b?.sessions.filter(r=>local(r)&&!r.closed)||[],r=>cashSummary(s,r.id).theoretical)
  const groups=<T>(list:T[],name:(item:T)=>string,amount:(item:T)=>number)=>{
    const totals=new Map<string,number>()
    for(const r of list)totals.set(name(r),(totals.get(name(r))||0)+amount(r))
    return [...totals].sort((a,b)=>b[1]-a[1])
  }
  const supplierDocs=b?.documents.filter(d=>local(d)&&include(d.date)&&d.status==='Validé'&&['FF','AF'].includes(d.kind))||[]
  return {rows,ht,cost,margin,charges,result:margin-charges,marginRate:percent(margin,cost),markRate:percent(margin,ht),
    revenue:sum(rows,r=>r.total),due:sum(claims,e=>e.remaining),owed:sum(debts,e=>e.remaining),credit,open,claims,debts,cash,
    overdue:sum(open.filter(e=>e.due<day()),e=>e.remaining),today:sum(open.filter(e=>e.due===day()),e=>e.remaining),
    returns:b?.returns.filter(r=>local(r)&&include(r.date)).length||0,credits:sum(entries.filter(e=>e.type==='Avoir'&&include(e.date)),e=>e.amount),
    collected:sum(Object.values(collections),n=>n),collections:Object.entries(collections),
    aged:groups(claims,e=>age(e),e=>e.remaining),
    clients:groups(rows,e=>label(s.customers,e.party),e=>e.net-e.cost),
    purchases:groups(supplierDocs,d=>d.partyName,d=>d.kind==='FF'?d.net:-d.net),
    spending:groups(expenses,e=>label(b!.categories,e.category),e=>e.amount),
    turnover:groups(rows,e=>day(e.date).slice(0,7),e=>e.net).sort(),
    margins:groups(rows,e=>day(e.date).slice(0,7),e=>e.net-e.cost).sort()}
}

// Les tickets comptants ne génèrent pas de créance. Compléter le relevé
// avec leur part encaissée immédiatement, sans dupliquer le crédit POS.
export function statement(s:State,id:string,supplier:boolean){
  const {rows,...balances}=outstanding(s,id)
  const lines=rows.filter(r=>r.type!=='POS').map(r=>({date:r.date,ref:r.ref,
    debit:r.credit?0:r.amount,credit:r.credit?r.amount:0,remaining:r.remaining}))
  let billed=sum(rows.filter(r=>r.type==='Facture'),r=>r.amount)
  let paid=sum(rows.filter(r=>r.type==='Règlement'),r=>r.amount)
  if(!supplier)for(const sale of s.sales){
    if(sale.customer!==id||sale.voided)continue
    const debt=rows.find(e=>e.type==='POS'&&e.source===sale.id)
    const debit=turnover(sale),credit=debit-(debt?.amount||0)
    lines.push({date:sale.at,ref:sale.number,debit,credit,remaining:debt?.remaining||0})
    billed+=debit
    paid+=credit
  }
  return {...balances,lines:lines.sort((a,b)=>a.date.localeCompare(b.date)),billed,paid,
    credits:sum(rows.filter(r=>r.type==='Avoir'),r=>r.amount)}
}
