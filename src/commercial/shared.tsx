import {useState,type ReactNode} from 'react'
import {DataTable,DateRangePicker,FilterBar,StatCard,StatusBadge,ActivityTimeline,CurrencyInput,WarehouseSelector} from '../components'
import {useStore} from '../workspace'
import {day,label,type State} from '../domain/model'
import {money} from '../domain/report'
import {download} from '../domain/files'
import {normalize} from '../domain/catalog'
import {Select} from '../features/ProductForm'
import {book} from './parties'
import {paymentStatus} from './ledger'
import type {AccountEntry,Document} from './types'
import {titles} from './types'
import type {PrintData} from './pdf'

export const MoneyInput=CurrencyInput
export const FinancialSummaryCard=StatCard
export const DocumentTimeline=ActivityTimeline
export function DocumentStatusBadge({doc}:{doc:Document}){return <StatusBadge>{doc.status}</StatusBadge>}
export function PaymentStatusBadge({entry}:{entry?:AccountEntry}){return <StatusBadge>{paymentStatus(entry)}</StatusBadge>}
export function DueDateIndicator({row}:{row:AccountEntry}){
  return <span className={row.remaining&&!row.credit&&row.due<day()?'text-red-500 font-semibold':''}>{row.due.split('-').reverse().join('/')}</span>
}
type Picker={v:string;set:(v:string)=>void}
export function CustomerPicker({v,set}:Picker){
  const {s}=useStore()
  return <Select rows={s.customers.filter(c=>c.terms?.active||c.id===v)} v={v} set={set} empty="Choisir un client"/>
}
export function SupplierPicker({v,set}:Picker){
  const {s}=useStore()
  return <Select rows={s.suppliers.filter(c=>c.terms?.active||c.id===v)} v={v} set={set} empty="Choisir un fournisseur"/>
}
export function Tabs({values,current,set}:{values:string[];current:string;set:(v:string)=>void}){
  return <div className="tools">{values.map(v=><button key={v} className={v===current?'primary':'secondary'} onClick={()=>set(v)}>{v}</button>)}</div>
}
export function Stats({items}:{items:Record<string,ReactNode>}){
  return <div className="stats">{Object.entries(items).map(([name,value])=><FinancialSummaryCard key={name} name={name} value={value}/>)}</div>
}
export function Register<T extends {id:string}>({name,rows,fields,actions,date,filters}:{name:string;rows:T[]
  fields:Record<string,(t:T)=>string|number>;actions?:(t:T)=>ReactNode;date?:(t:T)=>string;filters?:ReactNode}){
  const [q,set]=useState(''),[[start,end],range]=useState(['',''])
  const [hidden,hide]=useState<string[]>(()=>JSON.parse(localStorage.getItem('cols-'+name)||'[]'))
  const columns=Object.entries(fields).filter(([key])=>!hidden.includes(key))
  const filtered=rows.filter(r=>{
    const when=date?.(r)?.slice(0,10)
    return (!start||!!when&&when>=start)&&(!end||!!when&&when<=end)&&
      (!q||Object.values(fields).some(f=>normalize(String(f(r))).includes(normalize(q))))
  })
  return <DataTable rows={filtered} pref={name} controls={<FilterBar>
    <input className="field flex-1" type="search" aria-label={'Rechercher '+name} placeholder="Rechercher…" value={q} onChange={e=>set(e.target.value)}/>
    {date&&<DateRangePicker start={start} end={end} set={(a,b)=>range([a,b])}/>}
    {filters}
    <button className="secondary" disabled={!columns.length} onClick={()=>download([columns.map(c=>c[0]),...filtered.map(r=>columns.map(([,f])=>String(f(r))))],name,true)}>Excel</button>
    <details><summary className="cursor-pointer">Colonnes</summary><div className="tools py-2">{Object.keys(fields).map(k=><label key={k}><input type="checkbox" checked={!hidden.includes(k)} onChange={()=>{
      const next=hidden.includes(k)?hidden.filter(n=>n!==k):[...hidden,k]
      localStorage.setItem('cols-'+name,JSON.stringify(next));hide(next)
    }}/> {k}</label>)}</div></details>
  </FilterBar>} columns={[...(actions?[{name:'Actions',cell:actions}]:[]),...columns.map(([name,f])=>({name,cell:f,sort:f}))]}/>
}
export function Site(){
  const {site,siteChange}=useStore()
  return <WarehouseSelector value={site} set={siteChange} all/>
}
export function PDFPreview({data}:{data:PrintData}){
  return <section className="card p-4 space-y-3">
    <h2>{data.title}</h2><p>{data.subtitle}</p>
    <div className="overflow-auto"><table className="w-full text-xs"><thead><tr>{data.headers.map(k=><th key={k}>{k}</th>)}</tr></thead>
      <tbody>{data.rows.map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>
    {data.totals?.map(t=><b key={t} className="block text-right">{t}</b>)}
    <p>{data.notes}</p><p className="caption">Démonstration locale · Document non fiscal</p>
  </section>
}
export function PrintableDocument({data}:{data:PrintData}){
  const {s,error}=useStore()
  async function render(print:boolean){
    const tab=print?window.open('','_blank'):null
    try{
      const {buildPdf}=await import('./pdf')
      const doc=buildPdf(s.settings.company,book(s).branding,data)
      if(tab){
        const url=URL.createObjectURL(doc.output('blob'))
        tab.location.href=url
        setTimeout(()=>URL.revokeObjectURL(url),180000)
      }else doc.save(data.title+'.pdf')
    }catch(e){tab?.close();error(String(e))}
  }
  return <div className="tools"><button className="secondary" onClick={()=>render(false)}>PDF</button>
    <button className="secondary" onClick={()=>render(true)}>Aperçu et impression</button></div>
}
export function documentData(s:State,d:Document):PrintData{
  return {title:titles[d.kind]+' '+(d.number||'· Brouillon'),subtitle:[d.partyName,day(d.date),label(s.sites,d.site),d.user,d.status].join(' · '),
    headers:['Article','Qté','PU HT','Remise','Frais HT','TVA','TTC'],
    rows:d.lines.map(l=>[l.ref+' '+l.name,String(l.qty),money(l.unit),l.discount.toFixed(2)+' %',money(l.fees),l.vat+' %',money(l.total)]),
    totals:['HT '+money(d.net),'TVA '+money(d.total-d.net),'TTC '+money(d.total)],
    notes:[d.address,d.tax&&'MF '+d.tax,'Échéance '+d.due,d.terms,d.notes,...new Set(d.lines.map(l=>s.commerce?.documents.find(x=>x.id===l.source)?.number))].filter(Boolean).join(' · ')}
}
