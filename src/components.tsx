import {useState,type ReactNode,type InputHTMLAttributes} from 'react'
import {Package,Search,X,ScanBarcode} from 'lucide-react'
import {motion} from 'motion/react'
import {Modal} from './ui'
import {useStore} from './workspace'
import {type Product,type ProductStock} from './domain/model'
import {status,available} from './domain/stock'

type Children={children:ReactNode}
export function PageHeader({title,children,subtitle}:{title:string;subtitle?:string;children?:ReactNode}){
  return <div className="row flex-wrap"><div><h1 className="text-[28px] font-bold tracking-tight">{title}</h1>
    <p className="text-muted">{subtitle||'Démonstration locale · TND'}</p></div><div className="tools">{children}</div></div>
}
export function StatCard({name,value,click}:{name:string;value:ReactNode;click?:()=>void}){
  const body=<><span className="caption">{name}</span><strong className="display text-xl mt-2 block">{value}</strong></>
  return click?<button onClick={click} className="card text-left p-4 hover:border-brand">{body}</button>:<div className="card p-4">{body}</div>
}
export function StatusBadge({children}:Children){
  const color=['Rupture','Annulé','Inactif'].includes(String(children))?'bg-red-500/10 text-red-700 dark:text-red-300':
    ['Disponible','Reçu','Validé','Réglée'].includes(String(children))?'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300':'bg-brand/10 text-accent'
  return <span className={'inline-block rounded-full px-2.5 py-1 text-xs font-semibold '+color}>{children}</span>
}
export function StockIndicator({row}:{row:ProductStock}){
  return <span>{available(row)} · <StatusBadge>{status(row)}</StatusBadge></span>
}
export function ProductThumbnail({p}:{p:Product}){
  return p.image?<img className="size-12 object-contain rounded-lg" src={p.image.url} alt={p.name}/>:
    <span className="inline-grid place-items-center bg-canvas rounded-lg size-11 text-muted"><Package/></span>
}
export function FilterBar({children}:Children){return <div className="tools card p-3">{children}</div>}
export function EmptyState({children='Aucun résultat. Modifiez les filtres ou ajoutez une fiche.'}:{children?:ReactNode}){
  return <div className="p-6 text-muted text-center">{children}</div>
}
export function LoadingSkeleton(){return <div role="status" className="card p-8 motion-safe:animate-pulse">Chargement des données locales…</div>}
export function BarcodeInput({scan}:{scan:(q:string)=>void}){
  return <label className="flex items-center gap-2"><ScanBarcode/><input className="field" placeholder="Scanner puis Entrée" onKeyDown={e=>{
    if(e.key==='Enter'){e.preventDefault();scan(e.currentTarget.value);e.currentTarget.value=''}
  }}/></label>
}
export function ProductSearch({q,set,enter,autoFocus,id}:{q:string;set:(q:string)=>void;enter?:()=>void;autoFocus?:boolean;id?:string}){
  return <label className="flex items-center gap-2 field flex-1 min-w-0"><Search className="text-muted"/>
    <input type="search" id={id} aria-label="Recherche produit" placeholder="Réf., OEM, code-barres, pièce…" autoFocus={autoFocus} className="w-full min-w-0 outline-none"
      value={q} onChange={e=>set(e.target.value)} onKeyDown={e=>{if(e.key==='Enter')enter?.()}}/></label>
}
export function WarehouseSelector({value,set,all=false,title='Dépôt'}:{value:string;set:(v:string)=>void;all?:boolean;title?:string}){
  const {s}=useStore()
  return <select aria-label={title} className="field" value={value} onChange={e=>set(e.target.value)}>
    {all&&<option value="">Tous les dépôts</option>}{s.sites.map(w=><option key={w.id} value={w.id}>{w.name}</option>)}
  </select>
}
type Input={n:number;set:(v:number)=>void}&Omit<InputHTMLAttributes<HTMLInputElement>,'onChange'|'value'>
export function QuantityInput({n,set,...props}:Input){
  return <input className="field w-24" type="number" min="0" step="1" {...props} value={Number.isNaN(n)?'':n} onChange={e=>set(e.currentTarget.valueAsNumber)}/>
}
export function CurrencyInput({n,set,...props}:Input){
  return <QuantityInput n={n/1000} step=".001" set={v=>set(Math.round(v*1000))} {...props}/>
}
export function DateRangePicker({start,end,set}:{start:string;end:string;set:(a:string,b:string)=>void}){
  return <><input className="field" aria-label="Du" type="date" value={start} onChange={e=>set(e.target.value,end)}/>
    <input className="field" aria-label="Au" type="date" value={end} onChange={e=>set(start,e.target.value)}/></>
}
export function ConfirmationDialog({title,confirm,close}:{title:string;confirm:()=>void;close:()=>void}){
  return <Modal title={title} close={close}><div className="tools"><button className="secondary" onClick={close}>Annuler</button><button className="primary" onClick={confirm}>Confirmer</button></div></Modal>
}
export function SlideOverPanel({title,close,children}:Children&{title:string;close:()=>void}){
  const [full,expand]=useState(false)
  return <div className="fixed inset-0 z-50 bg-black/45 flex justify-end" onMouseDown={e=>{if(e.target===e.currentTarget)close()}}>
    <motion.section initial={{x:120}} animate={{x:0}} role="dialog" aria-label={title} className={'bg-canvas h-full overflow-auto w-full '+(full?'':'max-w-3xl')}>
      <div className="row p-4 bg-paper border-b border-line sticky top-0 z-10"><h2>{title}</h2><div className="tools">
        <button className="link" onClick={()=>expand(!full)}>{full?'Réduire':'Pleine page'}</button><button className="icon" aria-label="Fermer" onClick={close}><X/></button>
      </div></div><div className="p-5 grid grid-cols-1 gap-4">{children}</div>
    </motion.section>
  </div>
}
export function ActivityTimeline({items}:{items:string[]}){
  return items.length?<ol className="border-l border-brand ps-4 space-y-3">{items.map((v,i)=><li key={i}>{v}</li>)}</ol>:<EmptyState>Aucun événement enregistré.</EmptyState>
}
export interface Column<T>{name:string;cell:(r:T)=>ReactNode;sort?:(r:T)=>string|number}
export function DataTable<T extends {id:string}>({rows,columns,compact=false,pref='',controls}:{rows:T[];columns:Column<T>[];compact?:boolean;pref?:string;controls?:ReactNode}){
  const [page,go]=useState(0),[order,sort]=useState(''),[desc,reverse]=useState(false)
  const [widths,resize]=useState<Record<string,number>>(()=>JSON.parse(localStorage.getItem('widths'+pref)||'{}'))
  const by=columns.find(c=>c.name===order)?.sort
  const list=by?[...rows].sort((a,b)=>String(by(a)).localeCompare(String(by(b)),'fr',{numeric:true})*(desc?-1:1)):rows
  const size=compact?50:20,last=Math.max(0,Math.ceil(rows.length/size)-1),current=Math.min(last,page)
  return <div className="card overflow-hidden">
    {controls}
    <div className="overflow-auto max-h-[62vh]"><table className={'w-full text-sm '+(compact?'dense':'')}>
      <thead className="sticky top-0 z-10"><tr>{columns.map(c=><th key={c.name} className="relative">
        {c.sort?<button onClick={()=>{sort(c.name);reverse(c.name===order&&!desc);go(0)}}>{c.name} {order===c.name?desc?'↓':'↑':'↕'}</button>:c.name}
        {pref&&<span role="separator" className="absolute right-0 top-0 h-full w-2 cursor-col-resize border-r border-line" onPointerDown={e=>{
          const start=e.clientX,width=e.currentTarget.parentElement!.offsetWidth
          function move(ev:PointerEvent){
            const next={...widths,[c.name]:Math.max(64,width+ev.clientX-start)}
            resize(next);localStorage.setItem('widths'+pref,JSON.stringify(next))
          }
          window.addEventListener('pointermove',move)
          window.addEventListener('pointerup',()=>window.removeEventListener('pointermove',move),{once:true})
        }}/>}
      </th>)}</tr></thead>
      <tbody>{list.slice(current*size,(current+1)*size).map(r=><tr key={r.id} className="hover:bg-canvas">{columns.map(c=>
        <td key={c.name}><div className="truncate" style={{width:widths[c.name]}}>{c.cell(r)}</div></td>)}</tr>)}</tbody>
    </table></div>{!rows.length&&<EmptyState/>}
    <div className="row p-3 caption border-t border-line"><span>{rows.length} résultat(s)</span><div className="tools">
      <button disabled={!current} onClick={()=>go(current-1)}>Précédent</button>{current+1} / {last+1}<button disabled={current===last} onClick={()=>go(current+1)}>Suivant</button>
    </div></div>
  </div>
}
