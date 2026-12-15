import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {MotionConfig} from 'motion/react'
import {Shell,sections,Depot,type Open} from './Shell'
import {Dashboard,panels,priorities,Rows} from './Dashboard'
import {service,money,products,type Snapshot} from './service'
import {Modal} from './ui'
import './style.css'

function SaleForm({site,done}:{site:number,done:(depot:number)=>void}){
  const [depot,setDepot]=useState(site)
  const [product,select]=useState(0)
  const [qty,setQty]=useState(1)
  const [error,fail]=useState(false)
  return <form className="grid gap-4" onSubmit={async e=>{
    e.preventDefault()
    try{
      await service.sell({depot,product,qty})
      done(depot)
    }catch{fail(true)}
  }}>
    <Depot depot={depot} setDepot={setDepot}/>
    <select aria-label="Produit" className="field" onChange={e=>select(+e.target.value)}>
      {products.map((p,i)=><option key={p.ref} value={i}>{p.name} · {p.ref}</option>)}
    </select>
    <label className="row">Quantité<input className="field" type="number" min="1" max="99" required value={qty||''} onChange={e=>setQty(+e.target.value)}/></label>
    <b>Total TTC · {money(products[product].price*qty)}</b>
    <p className="caption">Simulation locale effacée au rechargement.</p>
    {error&&<p role="alert">Vente indisponible. Réessayez.</p>}
    <button disabled={depot===3} className="primary disabled:opacity-50">{depot===3?'Choisissez un dépôt':'Valider la vente'}</button>
  </form>
}

function Content({name,data,open}:{name:string,data:Snapshot,open:Open}){
  const [term,search]=useState('')
  const groups=panels(data)
  const aliases:Record<string,string>={
    'Ventes & facturation':'Dernières ventes','Clients & garages':'Dernières ventes',
    'Crédits & règlements':'Échéances à venir','Réapprovisionnement':'Stocks critiques',
    'Prévision ruptures':'Stocks critiques'
  }
  const rows=groups[aliases[name]||name]
  if(rows)return <Rows rows={rows}/>
  if(name==='Produits & Stock')return <Rows rows={products.map(p=>[p.name,p.ref,money(p.price)])}/>
  if(name==='Assistant IA')return <><p>Suggestions de démonstration</p>{priorities.map(([,title,label,target])=>
    <div className="my-4" key={title}>{title}<br/><button className="link" onClick={()=>open(target)}>{label} →</button></div>)}</>
  if(name==='Analyse des marges'||name==='Rapports & stats')return <Rows rows={[
    ['Chiffre d’affaires','TTC',money(data.revenue)],['Marge estimée','29 %',money(data.margin)]
  ]}/>
  if(name==='Stock dormant')return <Rows rows={[['8 références','Sans mouvement depuis 90 jours',money(4820500)]]}/>
  if(name==='Recherche'){
    const results=[
      ...products.map(p=>[p.name+' · '+p.ref,'Produits & Stock']),
      ...data.invoices.map(([id,client])=>[id+' · '+client,'Dernières ventes']),
      ...sections.slice(1).map(s=>[s,s])
    ].filter(([label])=>label.toLowerCase().includes(term.trim().toLowerCase()))
    return <><input autoFocus aria-label="Recherche" className="field w-full" placeholder="Référence, pièce, facture, client, module…" value={term} onChange={e=>search(e.target.value)}/>
      <div className="grid max-h-[50vh] overflow-auto mt-3">
        {results.map(([label,target])=><button key={label} className="text-left hover:bg-canvas p-2" onClick={()=>open(target)}>{label}</button>)}
        {!results.length&&'Aucun résultat. Essayez une autre référence.'}
      </div></>
  }
  return <p>Module prévu après la phase de démonstration. <button className="link" onClick={()=>open('')}>Retour au tableau de bord</button></p>
}

function App(){
  const [query,change]=useState({depot:0,period:0})
  const [data,update]=useState<Snapshot>()
  const [name,open]=useState('')
  const [error,fail]=useState(false)
  useEffect(()=>{
    let current=true
    fail(false)
    service.load(query).then(result=>{if(current)update(result)},()=>{if(current)fail(true)})
    return ()=>{current=false}
  },[query])
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){
        e.preventDefault()
        open('Recherche')
      }
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  },[])
  return <MotionConfig reducedMotion="user">
    <Shell open={open} depot={query.depot} setDepot={depot=>change({...query,depot})}>
      {error?<button className="field" onClick={()=>change({...query})}>Données indisponibles · Réessayer</button>:
        data?<Dashboard data={data} query={query} change={change} open={open}/>:<p>Chargement…</p>}
      {name&&data&&<Modal key={name} title={name} close={()=>open('')}>
        {name==='Vente comptoir'?<SaleForm site={query.depot} done={depot=>{open('');change({depot,period:0})}}/>:
        <Content name={name} open={open} data={data}/>}
      </Modal>}
    </Shell>
  </MotionConfig>
}
createRoot(document.getElementById('root')!).render(<App/>)
