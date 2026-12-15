import {useState} from 'react'
import {Banknote,TrendingUp,Package,Clock,SlidersHorizontal,Sparkles} from 'lucide-react'
import {motion} from 'motion/react'
import {Chart} from './Chart'
import {Depot,type Open} from './Shell'
import {Modal} from './ui'
import {date,money,products,depots,periods,type Query,type Snapshot} from './service'

const widgets=['Indicateurs KPI','Graphique & Assistant IA','Ventes, top produits & stocks critiques','Catégories, demandes & échéances']
export const priorities=[
  ['Haute','12 références risquent une rupture','Préparer commande','Réapprovisionnement'],
  ['Moyenne','8 produits sans mouvement depuis 90 jours','Voir stock dormant','Stock dormant'],
  ['Haute','4 clients ont dépassé leur échéance','Relancer clients','Crédits & règlements'],
  ['Contrôle','3 prix d’achat récents à vérifier','Vérifier les marges','Analyse des marges']
]
export function panels(data:Snapshot):Record<string,string[][]>{
  return {
    'Dernières ventes':data.invoices,
    'Produits les plus vendus':products.map((p,i)=>{
      const qty=Math.round([84,46,32,24][i]*data.factor)
      return [p.name,p.ref+' · '+qty+' u.',money(qty*p.price)]
    }),
    'Stocks critiques':['Kit distribution','Disques de frein','Filtre à gasoil','Amortisseur avant'].map((name,i)=>
      [name,'Seuil min. '+[5,8,15,6][i]+' · Stock '+[0,2,3,0][i],i===0||i===3?'Rupture':'Critique']),
    'Répartition du stock':['Pneumatiques','Freinage & suspension','Filtration & huiles','Électricité'].map((name,i)=>{
      const share=[38,24,21,17][i]
      return [name,share+' %',money(Math.round(data.stock*share/100))]
    }),
    'Demandes non satisfaites':[
      ['Alternateur','3 demandes · Rupture fournisseur',money(1380000)],
      ['Kit embrayage','2 demandes · Référence absente',money(1120000)],
      ['Capteur ABS','4 demandes · Stock épuisé',money(460000)]
    ],
    'Échéances à venir':[['Garage Horizon','Échue le '+date(-5),money(2450000)],['Pièces Atlas','Fournisseur · '+date(2),money(-1240000)],['Atelier Delta','Client · '+date(5),money(730000)]]
  }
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
  const cards=[
    ["Chiffre d’affaires TTC",data.revenue,'+14,2 %','vs période préc.',data.count+' factures validées','Détails','Dernières ventes',Banknote],
    ['Marge brute estimée',data.margin,'29,0 %','de taux moyen','Coût PAMP actualisé','Analyser','Analyse des marges',TrendingUp],
    ['Valeur du stock (achat)',data.stock,'2 840','références actives','19 ruptures critiques','Catalogue','Produits & Stock',Package],
    ['Reste à encaisser',data.due,'4','échéances dépassées','Dont '+money(Math.round(5180000*data.factor))+' échus','Relancer','Échéances à venir',Clock]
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
        <motion.article whileHover={{y:-2}} key={title} className="card p-5">
          <div className="row font-medium text-muted">{title}<Icon className="text-accent"/></div>
          <div className="display font-bold text-[clamp(22px,1.9vw,32px)] tracking-tight my-3 leading-tight">{money(value).slice(0,-4)} <span className="caption">TND</span></div>
          <p className="caption"><b className={i<2?'text-emerald-600':i===3?'text-red-500':'text-accent'}>{stat}</b> {context}</p>
          <div className="row border-t border-line mt-4 pt-3 caption flex-wrap"><span>{note}</span><button className="link" onClick={()=>open(target)}>{action} →</button></div>
        </motion.article>)}
    </section>}
    {!hidden.includes(1)&&<section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
      <Chart trend={data.trend}/>
      <article className="xl:col-span-4 bg-carbon text-white rounded-xl p-5">
        <div className="flex gap-3 items-center mb-4"><Sparkles className="text-violet-400"/><div><h2>Assistant IA — Priorités du jour</h2>
          <p className="text-xs text-slate-400">Simulation · {depots[query.depot]}</p></div></div>
        <div className="grid gap-2">{priorities.map(([level,title,action,target],i)=>
          <div key={title} className="bg-graphite rounded-lg border border-white/10 px-4 py-3">
            <div className="row text-xs flex-wrap"><b className={level==='Haute'?'text-red-400':'text-amber-400'}>{level}</b>
              <span className="text-slate-400">{['Rotations 30 j',money(4820500),money(Math.round(5180000*data.factor)),'+8,5 % coût'][i]}</span></div>
            <p className="font-medium my-1">{title}</p><button className="text-xs font-semibold text-orange-400 hover:underline" onClick={()=>open(target)}>{action} →</button>
          </div>)}</div>
      </article>
    </section>}
    {[2,3].map(group=>!hidden.includes(group)&&<section key={group} className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      {Object.entries(panels(data)).slice((group-2)*3,(group-1)*3).map(([title,rows])=>
        <article key={title} className="card p-5">
          <div className="row mb-2"><h2>{title}</h2><button className="link" onClick={()=>open(title)}>Voir →</button></div>
          <Rows rows={rows.slice(0,4)}/>
        </article>)}
    </section>)}
  </motion.main>
}
