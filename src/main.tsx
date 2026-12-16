import {migrate} from './commercial/migration'
import {useEffect,useState,useMemo,useRef,lazy,Suspense} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'motion/react'
import {Shell,sections} from './Shell'
import {Dashboard,recommendations} from './Dashboard'
import {Modal} from './ui'
import {Context,useStore,type Workspace} from './workspace'
import {LoadingSkeleton,ProductSearch,StockIndicator} from './components'
import {hold} from './domain/sales'
import {uid,label,type State,type Cart} from './domain/model'
import {LocalRepository,type Repository} from './domain/repository'
import {report} from './domain/report'
import {seed} from './domain/seed'
import {search} from './domain/search'
import {normalize} from './domain/catalog'
import {atSite} from './domain/stock'
import {Detail} from './features/Detail'
const Catalog=lazy(()=>import('./features/Catalog').then(m=>({default:m.Catalog})))
const POS=lazy(()=>import('./features/POS').then(m=>({default:m.POS})))
import {Sales} from './features/Payments'
const Movements=lazy(()=>import('./features/Movements').then(m=>({default:m.Movements})))
const Transfers=lazy(()=>import('./features/Transfers').then(m=>({default:m.Transfers})))
const Inventory=lazy(()=>import('./features/Inventory').then(m=>({default:m.Inventory})))
import {Demands,QuickDemand} from './features/Demands'
import {Settings,Taxonomy,Alerts} from './features/Settings'
import './style.css'

const Partners=lazy(()=>import('./commercial/Partners').then(m=>({default:m.Partners})))
const Documents=lazy(()=>import('./commercial/Documents').then(m=>({default:m.Documents})))
const Finance=lazy(()=>import('./commercial/Finance').then(m=>({default:m.Finance})))
const CashRegisterPanel=lazy(()=>import('./commercial/Treasury').then(m=>({default:m.CashRegisterPanel})))
const Cheques=lazy(()=>import('./commercial/Treasury').then(m=>({default:m.Cheques})))
const Expenses=lazy(()=>import('./commercial/Treasury').then(m=>({default:m.Expenses})))
const Profit=lazy(()=>import('./commercial/Treasury').then(m=>({default:m.Profit})))
const DocumentSettings=lazy(()=>import('./commercial/Treasury').then(m=>({default:m.DocumentSettings})))
const pages:Record<string,React.ComponentType>={
  'Produits et stock':Catalog,'Vente comptoir':POS,'Ventes & facturation':Sales,'Crédits & règlements':Finance,
  'Clients & garages':Partners,Fournisseurs:Partners,'Documents clients':Documents,Achats:Documents,'Retours & avoirs':Documents,
  'Caisse et trésorerie':CashRegisterPanel,'Chèques et échéances':Cheques,Dépenses:Expenses,'Rentabilité':Profit,'Modèles PDF':DocumentSettings,
  'Mouvements de stock':Movements,'Transferts dépôts':Transfers,Inventaires:Inventory,'Demandes non satisfaites':Demands,
  'Catégories et marques':Taxonomy,'Alertes de stock':Alerts,Paramètres:Settings
}
const aliases:Record<string,string>={
  'Dernières ventes':'Rentabilité','Encaissements':'Rentabilité','Dettes fournisseurs':'Crédits & règlements','Échéances échues':'Crédits & règlements','Créances clients':'Crédits & règlements','Analyse des marges':'Rentabilité',
  'Stocks critiques':'Alertes de stock','Rupture':'Alertes de stock','Derniers mouvements':'Mouvements de stock',
  'Produits les plus vendus':'Produits et stock','Réapprovisionnement':'Alertes de stock','Prévision ruptures':'Alertes de stock',
  'Rapports & stats':'Rentabilité',
  'Stock dormant':'Produits et stock','Compatibilité véhicules':'Produits et stock','Magasins & dépôts':'Paramètres'
}
function GlobalSearch({close}:{close:()=>void}){
  const {s,site,go,show,lost}=useStore()
  const [q,set]=useState('')
  const matches=search(s,q,site).slice(0,12)
  return <Modal title="Recherche" close={close}>
    <ProductSearch q={q} set={set} autoFocus/>
    <div className="grid max-h-[52vh] overflow-auto mt-3">
      {!matches.length&&<button className="link p-3" onClick={()=>lost('',q)}>Aucun produit · Enregistrer la demande</button>}
      {matches.map(({p,rank})=><button key={p.id} className="text-left hover:bg-canvas p-2" onClick={()=>show(p.id)}>
        {rank===2?'Suggestion · ':''}{p.name} · {p.ref}<div><StockIndicator row={atSite(s,site,p.id)}/></div></button>)}
      {q&&s.sales.filter(v=>normalize(v.number+label(s.customers,v.customer)).includes(normalize(q))).slice(-6).map(v=>
        <button className="secondary" key={v.id} onClick={()=>go('Ventes & facturation','ticket|'+v.number)}>{v.number} · {label(s.customers,v.customer)}</button>)}
      {sections.filter(v=>normalize(v).includes(normalize(q))).map(v=><button className="text-left p-2 hover:bg-canvas" key={v} onClick={()=>go(v)}>{v}</button>)}
    </div>
  </Modal>
}
function App(){
  const currentCart=useRef<Cart|null>(null)
  const repo=useRef<Repository|null>(null)
  const [s,load]=useState<State>(),[failure,error]=useState(''),[notice,notify]=useState('')
  const [page,navigate]=useState(sections[0]),[filter,setFilter]=useState(''),[detail,select]=useState(''),[modal,open]=useState('')
  const [request,ask]=useState<{id:string;text:string}>(),[query,change]=useState({depot:0,period:0})
  const [busy,setBusy]=useState(false),lock=useRef(false)
  const site=s?.sites[query.depot]?.id||''
  const data=useMemo(()=>s&&report(s,site,query.period),[s,site,query.period])
  useEffect(()=>{
    try{
      repo.current=new LocalRepository(seed,'partflow-local',migrate)
      repo.current.read().then(load).catch(e=>error(String(e)))
    }catch(e){error(String(e))}
  },[])
  useEffect(()=>{
    if(!notice)return
    const timer=setTimeout(()=>notify(''),3500)
    return ()=>clearTimeout(timer)
  },[notice])
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if(document.querySelector('dialog[open]'))return
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault();open('Recherche')
      }
      if(e.key==='Escape')select('')
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[])
  if(!s||!data)return failure?<button className="secondary" onClick={()=>location.reload()}>{failure} · Réessayer</button>:<LoadingSkeleton/>
  const run:Workspace['run']=async(title,apply,id=uid())=>{
    if(lock.current)return false
    lock.current=true;setBusy(true);error('')
    try{
      load(await repo.current!.commit(s.revision,id,title,apply))
      notify(title)
      return true
    }catch(e){error((e as Error).message);return false}
    finally{lock.current=false;setBusy(false)}
  }
  async function go(name:string,arg=''){
    const target=aliases[name]||name
    open('');select('');error('')
    if(target!==sections[0]&&!pages[target]){open(target);return}
    const cart=currentCart.current
    if(cart?.lines.length&&(page!==target||filter!==arg)){
      if(!await run('Panier conservé en attente',d=>hold(d,cart)))return
    }
    const preset:Record<string,string>={'Créances clients':'Clients','Dettes fournisseurs':'Fournisseurs','Échéances échues':'En retard','Produits les plus vendus':'top|'+query.period,'Rupture':'Rupture','Stock dormant':'dormant'}
    setFilter(arg||preset[name]||'')
    navigate(target);window.scrollTo(0,0)
  }
  const global:Workspace={s,currentCart,site,filter,page,go,run,busy,failure,error,
    siteChange:id=>change({...query,depot:id?s.sites.findIndex(w=>w.id===id):3}),
    show:id=>{open('');select(id)},
    lost:(id='',text='')=>{open('');ask({id,text})},
    reset:async confirmation=>{
      try{await repo.current!.reset(s.revision,confirmation);location.reload()}catch(e){error((e as Error).message)}
    }}
  const Page=pages[page]
  return <MotionConfig reducedMotion="user"><Context.Provider value={global}>
    <Shell open={go} page={page} alerts={data.issues} company={s.settings.company} depot={query.depot} setDepot={depot=>{
        if(currentCart.current?.lines.length){error('Mettez le panier en attente avant de changer de dépôt.');return}
        change({...query,depot})
      }}>
      {Page?<Suspense fallback={<LoadingSkeleton/>}><Page key={page+filter}/></Suspense>:<Dashboard data={data} query={query} change={change} open={name=>
        go(name,['Ventes & facturation','Analyse des marges','Dernières ventes','Rentabilité','Dépenses','Retours & avoirs','Encaissements'].includes(name)?'period|'+query.period:'')}/>}
    </Shell>
    {detail&&<Detail key={detail} id={detail} close={()=>select('')}/>}
    {request&&<QuickDemand {...request} close={()=>ask(undefined)}/>}
    {modal==='Recherche'?<GlobalSearch close={()=>open('')}/>:modal&&<Modal title={modal} close={()=>open('')}>
      {modal==='Assistant IA'?<><p>Simulation · règles locales</p>{recommendations(data).map(([,title,action,target])=>
        <div className="my-4" key={title}>{title}<br/><button className="link" onClick={()=>go(target)}>{action} →</button></div>)}</>:
        <p>Cette rubrique est prévue pour une prochaine phase. <button className="link" onClick={()=>open('')}>Fermer</button></p>}
    </Modal>}
    {(failure||notice)&&<button role={failure?'alert':'status'} onClick={()=>{error('');notify('')}} className={'fixed bottom-5 left-1/2 -translate-x-1/2 z-[100] p-4 rounded-xl text-white '+(failure?'bg-red-700':'bg-emerald-800')}>{failure||notice} ×</button>}
  </Context.Provider></MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App/>)
