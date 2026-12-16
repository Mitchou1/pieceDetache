import {useState} from 'react'
import {Banknote,TrendingUp,Package,Clock,SlidersHorizontal,Sparkles} from 'lucide-react'
import {motion} from 'motion/react'
import {Chart} from './Chart'
import {Depot,type Open} from './Shell'
import {Modal} from './ui'
import {date,money,depots,periods,type Query,type Snapshot} from './service'

const widgets=['Indicateurs KPI','Graphique & Assistant IA','Ventes, top produits & stocks critiques','Mouvements, demandes & créances']
export function recommendations(data:Snapshot){
  return [
    ['Stocks',data.missing+' références en rupture','Voir les alertes','Rupture'],
    ['Ventes',data.open+' demandes ouvertes','Examiner les demandes','Demandes non satisfaites'],
    ['Crédit',data.credits+' ventes avec solde','Voir les créances','Crédits & règlements'],
    ['Logistique',data.moving+' unités en transit','Suivre les transferts','Transferts dépôts']
  ]
}
export function Rows({rows}:{rows:string[][]}){
  return <ul className="divide-y divide-line">
    {rows.map(([name,sub,value,status],i)=><li key={i} className="row py-3 text-xs flex-wrap">
      <div><b className={name.match(/^(FA|TC)-/)?'font-mono':''}>{name}</b><p className="caption mt-1">{sub}</p></div>
      <div className={`text-right font-medium ${value==='Rupture'?'text-red-500':value==='Critique'?'text-amber-600':''}`}>{value}
        {status&&<div className={status==='Réglée'?'text-emerald-600':'text-accent'}>{status}</div>}
      </div>
    </li>)}
  </ul>
}
export function Dashboard({data,query,change,open}:{data:Snapshot,query:Query,change:(q:Query)=>void,open:Open}){
  const [configure,setConfigure]=useState(false)
  const [hidden,hide]=useState<number[]>(JSON.parse(globalThis.localStorage?.widgets||'[]'))
  const priorities=recommendations(data)
  const cards=[
    ["Chiffre d’affaires TTC",data.revenue,data.count,'ventes validées',periods[query.period],'Détails','Rentabilité',Banknote],
    ['Marge brute réalisée',data.margin,data.rate+' %','du CA HT','Coûts à la vente','Analyser','Analyse des marges',TrendingUp],
    ['Valeur du stock (achat)',data.stock,data.active,'références actives',data.missing+' ruptures · '+data.critical+' critiques','Catalogue','Produits et stock',Package],
    ['Reste à encaisser',data.due,data.credits,'ventes à crédit','Solde courant','Consulter','Créances clients',Clock]
  ] as const
  return <motion.main initial={{opacity:0.85,y:6}} animate={{opacity:1,y:0}} className="p-4 md:p-6 xl:p-8 grid gap-6 grid-cols-1">
    <div className="row flex-wrap gap-4">
      <div><h1 className="text-[28px] font-bold tracking-tight">Vue d’ensemble</h1>
      <p className="text-muted">Activité de votre magasin · {date()} (Africa/Tunis)</p></div>
      <div className="flex flex-wrap gap-2">
        <select className="field" aria-label="Période commerciale" value={query.period} onChange={e=>change({...query,period:+e.target.value})}>
          {periods.map((p,i)=><option key={p} value={i}>{p}</option>)}
        </select>
        <Depot depot={query.depot} setDepot={depot=>change({...query,depot})}/>
        <button className="field row" onClick={()=>setConfigure(true)}><SlidersHorizontal/>Widgets</button>
      </div>
    </div>
    {configure&&<Modal title="Personnaliser l’affichage" close={()=>setConfigure(false)}>
      {widgets.map((w,i)=><label key={w} className="flex gap-2 py-2"><input className="accent-brand" type="checkbox" checked={!hidden.includes(i)} onChange={()=>{
        const next=hidden.includes(i)?hidden.filter(n=>n!==i):[...hidden,i]
        localStorage.widgets=JSON.stringify(next)
        hide(next)
      }}/>{w}</label>)}
    </Modal>}
    {!hidden.includes(0)&&<section className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map(([title,value,stat,context,note,action,target,Icon],i)=>
        <motion.article whileHover={{y:-2}} key={title} className="card p-5 cursor-pointer" onClick={()=>open(target)}>
          <div className="row font-medium text-muted">{title}<Icon className="text-accent"/></div>
          <div className="display font-bold text-[clamp(22px,1.9vw,32px)] tracking-tight my-3 leading-tight">{money(value).slice(0,-4)} <span className="caption">TND</span></div>
          <p className="caption"><b className={i<2?'text-emerald-600':i===3?'text-red-500':'text-accent'}>{stat}</b> {context}</p>
          <div className="row border-t border-line mt-4 pt-3 caption flex-wrap"><span>{note}</span><button className="link">{action} →</button></div>
        </motion.article>)}
    </section>}
    {!hidden.includes(0)&&<section className="stats">
      {([
        ['Encaissements bruts',money(data.metrics.collected),'Encaissements'],
        ['Dettes fournisseurs',money(data.metrics.owed),'Dettes fournisseurs'],
        ['Échéances échues',money(data.metrics.overdue),'Échéances échues'],
        ['Dépenses',money(data.metrics.charges),'Dépenses'],
        ['Espèces en caisse',money(data.metrics.cash),'Caisse et trésorerie'],
        ['Retours',String(data.metrics.returns),'Retours & avoirs'],
        ['Avoirs émis et reçus',money(data.metrics.credits),'Retours & avoirs'],
        ['Résultat estimé',money(data.metrics.result),'Rentabilité']
      ]).map(([name,value,target])=><button className="card p-4 text-left hover:border-brand" key={name} onClick={()=>open(target)}>
        <span className="caption">{name}</span><b className="display block text-lg mt-2">{value}</b>
      </button>)}
    </section>}
    {!hidden.includes(1)&&<section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <Chart trend={data.trend}/>
      <article className="xl:col-span-4 bg-carbon text-white rounded-xl p-5">
        <div className="flex gap-3 items-center mb-4"><Sparkles className="text-violet-400"/><div><h2>Assistant IA — Priorités du jour</h2>
          <p className="text-xs text-slate-400">Simulation · {depots[query.depot]}</p></div></div>
        <div className="grid gap-2">{priorities.map(([level,title,action,target],i)=>
          <div key={title} className="bg-graphite rounded-lg border border-white/10 px-4 py-3">
            <div className="row text-xs flex-wrap"><b className={i===0?'text-red-400':'text-amber-400'}>{level}</b>
              <span className="text-slate-400">{depots[query.depot]}</span></div>
            <p className="font-medium my-1">{title}</p><button className="text-xs font-semibold text-orange-400 hover:underline" onClick={()=>open(target)}>{action} →</button>
          </div>)}</div>
      </article>
    </section>}
    {[2,3].map(group=>!hidden.includes(group)&&<section key={group} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {Object.entries(data.panels).slice((group-2)*3,(group-1)*3).map(([title,rows])=>
        <article key={title} className="card p-5">
          <div className="row mb-2"><h2>{title}</h2><button className="link" onClick={()=>open(title)}>Voir →</button></div>
          {rows.length?<Rows rows={rows.slice(0,4)}/>:<p className="caption">Aucune opération sur cette sélection.</p>}
        </article>)}
    </section>)}
    {!hidden.includes(3)&&<details className="card p-5"><summary className="cursor-pointer">Répartition du stock</summary><Rows rows={data.breakdown}/></details>}
  </motion.main>
}
