import {useState} from 'react'
import {motion,useReducedMotion} from 'motion/react'
import {type Snapshot,money} from './service'

const series=[
  ['Chiffre d’affaires','#FF5C00','value'],
  ['Achats fournisseurs','var(--bars)','buying'],
  ['Marge brute','#10B981','margin'],
  ['CA N-1','#94A3B8','previous']
] as const

export function Chart({trend}:Pick<Snapshot,'trend'>){
  const [mode,setMode]=useState('Histogrammes')
  const [compare,toggle]=useState(false)
  const [active,focus]=useState<number>()
  const reduced=useReducedMotion()
  const visible=series.slice(0,compare?4:3)
  const values=trend.flatMap(d=>visible.map(([, ,key])=>d[key]))
  const base=Math.min(0,...values)
  const step=Math.max(1000,Math.ceil((Math.max(...values)-base)/5000)*1000)
  const y=(value:number)=>264-(value-base)/step*48
  const x=(i:number)=>100+i*96
  return <article className="card p-5 xl:col-span-8 flex flex-col gap-5 [--bars:#20242C] dark:[--bars:#d1d5db]">
    <div className="row flex-wrap">
      <div><h2 className="text-lg">Performance commerciale & achats</h2>
      <p className="caption mt-1">Chiffre d’affaires TTC, achats fournisseurs et marge brute sur 6 mois (TND)</p></div>
      <div className="flex items-center gap-3 text-xs">
        <select className="field" aria-label="Type de graphique" value={mode} onChange={e=>setMode(e.target.value)}>
          {['Histogrammes','Courbes','Surfaces'].map(m=><option key={m}>{m}</option>)}
        </select>
        <label><input type="checkbox" className="accent-brand" checked={compare} onChange={()=>toggle(!compare)}/> N-1</label>
      </div>
    </div>
    <div className="flex gap-4 flex-wrap caption">
      {visible.map(([label,color])=><span key={label}><i className="inline-block size-2.5 rounded-xs mr-1" style={{background:color}}/>{label}</span>)}
    </div>
    <div className="flex-1 relative flex items-center">
      <svg viewBox="0 0 640 302" className="w-full overflow-visible text-muted" aria-label="Résultats mensuels en TND">
        {[0,1,2,3,4,5].map(n=><g key={n}>
          <text x="44" y={y(base+step*n)+4} textAnchor="end" fontSize="13" fill="currentColor">{Math.round((base+step*n)/1000)}</text>
          <line x1="54" x2="632" y1={y(base+step*n)} y2={y(base+step*n)} stroke="var(--line)" strokeDasharray="4 4"/>
        </g>)}
        {visible.map(([label,color,ratio],j)=>{
          const points=trend.map((d,i)=>x(i)+','+y(d[ratio])).join(' L')
          return mode==='Histogrammes'?trend.map((d,i)=>
            <motion.rect key={label+i} x={x(i)+(j-visible.length/2)*15} width="12" rx="3" fill={color}
              initial={reduced||typeof window==="undefined"?false:{height:0,y:264}} animate={{height:Math.abs(y(0)-y(d[ratio])),y:Math.min(y(0),y(d[ratio]))}} transition={{delay:i*.04,duration:.45}}/>):
            <motion.path key={label} d={'M'+points+(mode==='Surfaces'?' L580,264 L100,264 Z':'')} stroke={color} strokeWidth="3" fill={mode==='Surfaces'?color:'none'} fillOpacity=".12" initial={{pathLength:reduced?1:0}} animate={{pathLength:1}}/>
        })}
        {trend.map((d,i)=><g key={d.label}>
          <text x={x(i)} y="290" textAnchor="middle" fill="currentColor" fontSize="14">{d.label}</text>
          <rect tabIndex={0} aria-label={d.label+' '+money(d.value)} x={x(i)-44} width="90" height="265" fill="transparent" onFocus={()=>focus(i)} onBlur={()=>focus(undefined)} onPointerEnter={()=>focus(i)} onPointerLeave={()=>focus(undefined)}/>
        </g>)}
      </svg>
      {active!==undefined&&<div className="absolute top-0 bg-carbon text-white p-3 rounded-lg text-xs pointer-events-none max-w-full" style={{[active<3?'right':'left']:0}}>
        {trend[active].label}
        {visible.map(([label,,r])=><div key={label}>{label} · {money(Math.round(trend[active][r]))}</div>)}
      </div>}
    </div>
    <p className="border-t border-line pt-4 text-muted">Total 6 mois · <strong className="text-accent">{money(trend.reduce((sum,d)=>sum+d.value,0))}</strong></p>
  </article>
}
