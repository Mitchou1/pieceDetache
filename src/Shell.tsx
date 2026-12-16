import {useState,type ReactNode} from 'react'
import {LayoutDashboard,Sparkles,ChartColumn,Monitor,Receipt,Users,Wallet,Undo2,Package,ArrowLeftRight,ClipboardCheck,Car,Truck,ShoppingCart,Factory,RefreshCw,SearchX,TrendingDown,Hourglass,ChartPie,Shield,Store,History,CreditCard,Settings,Menu,PanelLeft,ChevronDown,ChevronRight,Search,Bell,Moon,Sun,Plus,Pin,Box,type LucideIcon} from 'lucide-react'
import {motion} from 'motion/react'
import {depots,date} from './service'

const groups:Record<string,[string,LucideIcon][]>={
  Pilotage:[['Tableau de bord',LayoutDashboard],['Assistant IA',Sparkles],['Rapports & stats',ChartColumn]],
  Commercial:[['Vente comptoir',Monitor],['Ventes & facturation',Receipt],['Documents clients',ClipboardCheck],['Clients & garages',Users],['Crédits & règlements',Wallet],['Retours & avoirs',Undo2]],
  Trésorerie:[['Caisse et trésorerie',Wallet],['Chèques et échéances',CreditCard],['Dépenses',Receipt],['Rentabilité',ChartColumn]],
  'Stock & Catalogue':[['Produits et stock',Package],['Catégories et marques',Box],['Alertes de stock',Bell],['Mouvements de stock',ArrowLeftRight],['Inventaires',ClipboardCheck],['Compatibilité véhicules',Car],['Transferts dépôts',Truck]],
  Approvisionnement:[['Achats',ShoppingCart],['Fournisseurs',Factory],['Réapprovisionnement',RefreshCw]],
  Intelligence:[['Demandes non satisfaites',SearchX],['Prévision ruptures',TrendingDown],['Stock dormant',Hourglass],['Analyse des marges',ChartPie]],
  Administration:[['Utilisateurs & rôles',Shield],['Magasins & dépôts',Store],['Journal d’activité',History],['Abonnement',CreditCard],['Modèles PDF',Receipt],['Paramètres',Settings]]
}
export const sections=Object.values(groups).flat().map(([name])=>name)
export type Open=(name:string)=>void
type Props={open:Open,depot:number,setDepot:(index:number)=>void}
export function Depot({depot,setDepot}:Omit<Props,'open'>){
  return <select aria-label="Point de vente" className="field min-w-0 text-sm" value={depot} onChange={e=>setDepot(+e.target.value)}>
    {depots.map((d,i)=><option key={d} value={i}>{d}</option>)}
  </select>
}
export function Shell({open,depot,setDepot,children,page=sections[0],alerts=0,company='Pièces Démo TN'}:Props & {children:ReactNode;page?:string;alerts?:number;company?:string}){
  const [small,collapse]=useState(false)
  const [mobile,show]=useState(false)
  const [dark,theme]=useState(typeof document!=='undefined'&&document.documentElement.classList.contains('dark'))
  const [pins,pin]=useState<string[]>(JSON.parse(globalThis.localStorage?.pins||'[]').map((n:string)=>n==='Produits & Stock'?'Produits et stock':n))
  const compact=small&&!mobile
  function navigate(name:string){
    show(false)
    open(name)
  }
  return <div className="flex" onKeyDown={e=>e.key==='Escape'&&show(false)}>
    {mobile&&<button aria-label="Fermer le menu" onClick={()=>show(false)} className="fixed inset-0 bg-black/50 z-30 lg:hidden"/>}
    <motion.aside animate={{width:compact?76:248}} initial={false} transition={{duration:.22}}
      className={`bg-carbon text-slate-100 h-dvh shrink-0 flex-col z-40 top-0 fixed lg:sticky lg:flex ${mobile?'flex':'hidden'}`}>
      <div className="flex items-center gap-3 h-[68px] shrink-0 px-5">
        <span className="bg-brand rounded-lg size-9 grid place-items-center text-carbon"><Box/></span>
        {!compact&&<div><b className="display text-lg whitespace-nowrap">PARTFLOW <span className="text-brand">AI</span></b>
        <div className="text-[10px] uppercase tracking-widest text-slate-400">Auto Intelligence</div></div>}
      </div>
      <nav className="flex-1 overflow-auto px-3 pb-4 [scrollbar-width:thin]">
        {!compact&&<div className="grid gap-2 text-xs text-slate-400 px-1 my-3">
          Société<strong className="text-white text-sm">{company}</strong>
          Point de vente<div className="[&>select]:bg-raised [&>select]:text-white [&>select]:border-white/10 [&>select]:w-full">
          <Depot depot={depot} setDepot={setDepot}/></div>
        </div>}
        {Object.entries({Favoris:Object.values(groups).flat().filter(([n])=>pins.includes(n)),...groups}).map(([group,items])=>
          items.length>0&&<details open key={group} className="group">
            <summary className="row cursor-pointer uppercase tracking-widest text-[10px] text-slate-400 font-semibold mt-4 mb-2 px-3">
              {compact?'•••':<>{group}<ChevronDown className="group-not-open:-rotate-90"/></>}
            </summary>
            {items.map(([name,Icon])=><div key={name} className={`row rounded-lg hover:bg-raised pr-1 ${name===page?'bg-brand/15 text-brand':''}`}>
              <button title={name} onClick={()=>navigate(name)} className="flex items-center gap-3 px-3 py-2.5 text-left text-[13px] flex-1">
                <Icon/>{!compact&&name}
              </button>
              {!compact&&name!==sections[0]&&<button aria-label={'Favori '+name} aria-pressed={pins.includes(name)}
                className="p-1 text-slate-500 hover:text-white aria-pressed:text-brand [&>svg]:size-3.5"
                onClick={()=>{
                  const next=pins.includes(name)?pins.filter(n=>n!==name):[...pins,name]
                  localStorage.pins=JSON.stringify(next)
                  pin(next)
                }}><Pin/></button>}
            </div>)}
          </details>)}
      </nav>
      <div className="border-t border-white/10 p-4">
        {!compact&&<div className="text-xs text-slate-400 mb-3"><span className="text-emerald-400">● Démo locale</span> · TND · {date()}</div>}
        <div className="flex gap-3"><b className="bg-raised rounded-full p-2">PF</b>{!compact&&<div>Équipe démo<div className="text-xs text-slate-400">Administrateur</div></div>}</div>
      </div>
    </motion.aside>
    <div className="min-w-0 flex-1">
      <header className="sticky top-0 bg-paper border-b border-line row px-3 md:px-6 h-[68px] z-20">
        <button aria-label="Menu" className="icon lg:hidden" onClick={()=>show(true)}><Menu/></button>
        <button aria-label="Réduire le menu" className="icon hidden lg:grid" onClick={()=>collapse(!small)}><PanelLeft/></button>
        <span className="hidden xl:flex gap-2 items-center text-xs text-muted">PartFlow <ChevronRight/> {page}</span>
        <button aria-label="Rechercher" className="row text-muted sm:border sm:border-line sm:rounded-lg sm:bg-canvas sm:flex-1 sm:max-w-lg sm:mx-2 text-xs p-2" onClick={()=>open('Recherche')}>
          <Search/><span className="hidden sm:block truncate">Réf. OEM, pièce, client, facture…</span><kbd className="hidden md:block whitespace-nowrap">Ctrl K</kbd>
        </button>
        <button className="hidden md:flex items-center gap-2 text-violet-600 dark:text-violet-300 font-semibold" onClick={()=>open('Assistant IA')}><Sparkles/>Flow AI</button>
        <button className="icon relative" aria-label="Notifications" onClick={()=>open('Stocks critiques')}><Bell/><b className="absolute top-0 right-0 bg-brand text-carbon rounded-full w-4 text-xs">{alerts}</b></button>
        <button className="icon" aria-label="Changer de thème" onClick={()=>{
          localStorage.theme=dark?'light':'dark'
          document.documentElement.classList.toggle('dark')
          theme(!dark)
        }}>{dark?<Sun/>:<Moon/>}</button>
        <span className="hidden xl:block text-xs">FR</span>
        <button className="primary shrink-0" aria-label="Nouvelle vente" onClick={()=>open('Vente comptoir')}><Plus/><span className="hidden sm:inline">Nouvelle vente</span></button>
      </header>
      {children}
    </div>
  </div>
}
