import {useState} from 'react'
import {DataTable,PageHeader,StatCard,ProductThumbnail,StatusBadge,FilterBar,ProductSearch,WarehouseSelector,EmptyState,type Column} from '../components'
import {useStore} from '../workspace'
import {type Product,label,find} from '../domain/model'
import {search} from '../domain/search'
import {locationText} from '../domain/catalog'
import {atSite,available,status,value,productValue} from '../domain/stock'
import {margin,net,sum,discount} from '../domain/finance'
import {inPeriod} from '../domain/report'
import {money} from '../service'
import {ProductForm,Select} from './ProductForm'
import {labels} from './Detail'
import {ExportMenu,ImportWizard} from './Import'

export function Catalog(){
  const {s,site,siteChange,filter,show,run,lost}=useStore()
  const [q,set]=useState(''),[create,edit]=useState(false),[upload,wizard]=useState(false),[full,expand]=useState(false)
  const top=filter.startsWith('top|')
  const dormant=filter==='dormant'
  const [state,choose]=useState(top||dormant?'':filter||'Actif'),[cat,category]=useState(''),[sub,child]=useState(''),[brand,mark]=useState(''),[supplier,source]=useState('')
  const [noPhoto,photos]=useState(false),[idle,sleep]=useState(false),[limits,bounds]=useState(['','','',''])
  const [mode,switchMode]=useState(localStorage.view||'Détaillé'),[selected,select]=useState<string[]>([])
  const [hidden,hide]=useState<string[]>(JSON.parse(localStorage.columns||'["OEM","Fournisseur","Réservé","TVA","Achat HT","PAMP","Vente HT","Valeur","Marge"]'))
  const rows=s.products.map(p=>({...p,b:atSite(s,site,p.id)}))
  type Row=typeof rows[number]
  const active=rows.filter(p=>p.active)
  const map=new Map(rows.map(p=>[p.id,p]))
  const moved=new Set(s.moves.filter(m=>(!site||m.site===site)&&(!dormant||Date.parse(m.at)>Date.now()-90*86400000)).map(m=>m.product))
  const sold=new Map<string,number>()
  if(top)for(const sale of s.sales){
    if(sale.voided||site&&sale.site!==site||!inPeriod(sale.at,+filter.split('|')[1]))continue
    for(const l of sale.lines)sold.set(l.product,(sold.get(l.product)||0)+l.qty-l.returned)
  }
  const results=search(s,q,site).map(({p,rank})=>({...map.get(p.id)!,rank})).filter(p=>
    (!top||sold.get(p.id))&&(!state||(state==='Inactif'?!p.active:p.active&&(state==='Actif'||status(p.b)===state)))&&(!cat||p.category===cat)&&(!sub||sub===p.sub)&&(!brand||p.brand===brand)&&
    (!supplier||p.offers.some(o=>o.supplier===supplier))&&(!noPhoto||!p.image)&&(!idle&&!dormant||!moved.has(p.id))&&(!dormant||p.b.qty>0)&&
    (!limits[0]||p.price>=+limits[0]*1000)&&(!limits[1]||p.price<=+limits[1]*1000)&&(!limits[2]||margin(p)>=+limits[2])&&(!limits[3]||margin(p)<=+limits[3]))
  if(top&&!q)results.sort((a,b)=>sold.get(b.id)!-sold.get(a.id)!)
  const checked=results.filter(p=>selected.includes(p.id))
  const toggle=(p:Product)=><input type="checkbox" aria-label={'Sélection '+p.ref} checked={selected.includes(p.id)} onChange={e=>select(e.target.checked?[...selected,p.id]:selected.filter(x=>x!==p.id))}/>
  const fields:Record<string,(p:Row)=>string|number>={
    OEM:p=>p.references.filter(r=>r.kind==='OEM').map(r=>r.value).join(', '),Marque:p=>label(s.brands,p.brand),Catégorie:p=>label(s.categories,p.category),
    Fournisseur:p=>label(s.suppliers,(p.offers.find(o=>o.preferred)||p.offers[0])?.supplier),
    Emplacement:p=>site?locationText(p.b.location):'Multi-dépôt',Physique:p=>p.b.qty,Réservé:p=>p.b.reserved,Disponible:p=>available(p.b),Seuil:p=>p.b.min,
    'Achat HT':p=>discount(p.gross,p.discount),PAMP:p=>value(1,p.b.average),'Vente HT':p=>net(p.price,p.vat),TVA:p=>p.vat,'Vente TTC':p=>p.price,Marge:margin,Valeur:p=>productValue(s,site,p.id)
  }
  const cols:Column<Row>[]=[
    {name:'Choix',cell:toggle},{name:'Photo',cell:p=><ProductThumbnail p={p}/>},
    {name:'Référence',sort:p=>p.ref,cell:p=><button className="link font-mono" onClick={()=>show(p.id)}>{p.ref}</button>},
    {name:'Désignation',sort:p=>p.name,cell:p=><button onClick={()=>show(p.id)}>{p.name}</button>},
    ...Object.entries(fields).map(([name,sort])=>({name,sort,cell:(p:Row)=>['Achat HT','PAMP','Vente HT','Vente TTC','Valeur'].includes(name)?money(+sort(p)):sort(p)+(['TVA','Marge'].includes(name)?' %':'')})),
    {name:'Statut',sort:p=>status(p.b),cell:p=><StatusBadge>{p.active?status(p.b):'Inactif'}</StatusBadge>},
    {name:'Actions',cell:p=><div className="tools"><button className="link" onClick={()=>show(p.id)}>Fiche</button>{!available(p.b)&&<button className="link" onClick={()=>lost(p.id)}>Demande</button>}</div>}
  ]
  if(top)cols.splice(4,0,{name:'Unités vendues',cell:p=>sold.get(p.id)})
  return <main className={'page '+(full?'focus-mode':'')}>
    <PageHeader title="Produits et stock">
      <button className="secondary" onClick={()=>wizard(true)}>Importer</button><ExportMenu rows={results} site={site}/>
      <button className="primary" onClick={()=>edit(true)}>+ Nouveau produit</button>
    </PageHeader>
    {dormant&&<p>Stock dormant · Quantité physique positive sans mouvement depuis 90 jours</p>}
    {top&&<p>Classement des ventes nettes sur la période du tableau de bord</p>}
    <div className="stats">
      <StatCard name="Références actives" value={active.length} click={()=>choose('Actif')}/>
      <StatCard name="Valeur du stock" value={money(sum(rows,p=>productValue(s,site,p.id)))}/>
      {['Disponible','Critique','Rupture'].map(name=><StatCard key={name} name={name} value={active.filter(p=>status(p.b)===name).length} click={()=>choose(name)}/>)}
    </div>
    <FilterBar>
      <ProductSearch q={q} set={set}/><WarehouseSelector all value={site} set={siteChange}/>
      <select className="field" value={state} onChange={e=>choose(e.target.value)}><option value="">Tous les statuts</option>{['Actif','Disponible','Critique','Rupture','Inactif'].map(t=><option key={t}>{t}</option>)}</select>
      <select className="field" value={mode} onChange={e=>{localStorage.view=e.target.value;switchMode(e.target.value)}}>{['Détaillé','Compact','Grille'].map(t=><option key={t}>{t}</option>)}</select>
      <button className="secondary" onClick={()=>expand(!full)}>{full?'Réduire':'Plein écran'}</button>
      <details className="w-full"><summary className="cursor-pointer font-semibold">Filtres avancés</summary><div className="tools mt-3">
        <Select v={cat} set={v=>{category(v);child('')}} rows={s.categories.filter(c=>!c.parent)} empty="Catégorie"/>
        <Select v={sub} set={child} rows={s.categories.filter(c=>cat&&c.parent===cat)} empty="Sous-catégorie"/>
        <Select v={brand} set={mark} rows={s.brands} empty="Marque"/><Select v={supplier} set={source} rows={s.suppliers} empty="Fournisseur"/>
        {['TTC min','TTC max','Marge min','Marge max'].map((v,i)=><input key={v} className="field w-32" type="number" placeholder={v} value={limits[i]} onChange={e=>bounds(limits.map((l,j)=>i===j?e.target.value:l))}/>)}
        <label><input type="checkbox" checked={noPhoto} onChange={()=>photos(!noPhoto)}/> Sans photo</label>
        <label><input type="checkbox" checked={idle} onChange={()=>sleep(!idle)}/> Sans mouvement</label>
      </div></details>
      <details className="w-full"><summary className="cursor-pointer">Personnaliser les colonnes</summary><div className="tools mt-3">{cols.slice(1,-1).map(c=>
        <label key={c.name}><input type="checkbox" checked={!hidden.includes(c.name)} onChange={()=>{
          const next=hidden.includes(c.name)?hidden.filter(n=>n!==c.name):[...hidden,c.name]
          localStorage.columns=JSON.stringify(next);hide(next)
        }}/> {c.name}</label>)}</div></details>
    </FilterBar>
    <div className="tools">
      <button className="secondary" onClick={()=>select(checked.length?[]:results.map(p=>p.id))}>{checked.length?'Désélectionner':'Tout sélectionner'} ({checked.length})</button>
      <button className="secondary" disabled={!checked.length} onClick={()=>labels(checked)}>Imprimer les étiquettes</button>
      {['Archiver','Réactiver'].map((name,i)=><button key={name} className="secondary" disabled={!checked.length} onClick={()=>{
        if(confirm(name+' '+checked.length+' produit(s) ?'))void run('Statuts enregistrés',d=>{for(const p of checked)find(d.products,p.id).active=!!i})
      }}>{name}</button>)}
      {results.some(p=>p.rank===2)&&<span className="caption">Suggestions approximatives en fin de liste</span>}
    </div>
    {mode==='Grille'?<div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-4 gap-4">{results.map(p=>
      <div key={p.id} className="card p-4 space-y-3"><div className="row"><ProductThumbnail p={p}/>{toggle(p)}</div>
        <button className="block font-bold text-left" onClick={()=>show(p.id)}>{p.name}</button><p className="caption">{p.ref} · {available(p.b)} disponibles</p><b>{money(p.price)}</b>
      </div>)}</div>:<DataTable pref="catalog" compact={mode==='Compact'} rows={results} columns={cols.filter(c=>!hidden.includes(c.name))}/>}
    {!results.length&&<EmptyState><button className="link" onClick={()=>lost('',q)}>Enregistrer une demande non satisfaite</button></EmptyState>}
    {create&&<ProductForm close={()=>edit(false)}/>}
    {upload&&<ImportWizard close={()=>wizard(false)}/>}
  </main>
}
