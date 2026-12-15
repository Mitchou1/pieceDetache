import {useState} from 'react'
import {useStore} from '../workspace'
import {PageHeader,QuantityInput,DataTable,WarehouseSelector,StatCard} from '../components'
import {classify} from '../domain/taxonomy'
import {normalize} from '../domain/catalog'
import {alerts,balance,available} from '../domain/stock'
import {find,label,check} from '../domain/model'
import {Select} from './ProductForm'
import {relevant} from '../domain/operations'

export function Taxonomy(){
  const {s,run}=useStore()
  const [kind,choose]=useState('Catégorie'),[name,edit]=useState(''),[parent,pick]=useState(s.categories[0].id)
  return <main className="page"><PageHeader title="Catégories et marques"/>
    <div className="tools card p-4">
      <select className="field" value={kind} onChange={e=>{choose(e.target.value);pick(s.categories[0].id)}}>{['Catégorie','Sous-catégorie','Marque','Attribut'].map(v=><option key={v}>{v}</option>)}</select>
      {['Sous-catégorie','Attribut'].includes(kind)&&<Select rows={s.categories.filter(c=>kind==='Attribut'||!c.parent)} v={parent} set={pick}/>}
      <input className="field" placeholder="Nouveau libellé" value={name} onChange={e=>edit(e.target.value)}/>
      <button className="primary" onClick={async()=>{
        if(await run('Ajout enregistré',d=>classify(d,kind,name,kind==='Catégorie'?'':parent)))edit('')
      }}>Ajouter</button>
    </div>
    <DataTable rows={s.categories} columns={[{name:'Catégorie',cell:c=>c.name,sort:c=>c.name},{name:'Parent',cell:c=>label(s.categories,c.parent)},
      {name:'Attributs',cell:c=>c.attributes.join(' · ')},{name:'Modifier',cell:c=><button className="link" onClick={()=>{
        const v=prompt('Renommer',c.name)
        if(v?.trim())void run('Catégorie renommée',d=>{check(!d.categories.some(r=>r.parent===c.parent&&normalize(r.name)===normalize(v)),'Doublon');find(d.categories,c.id).name=v})
      }}>Renommer</button>}]}/>
    <div className="card p-5 space-y-3"><h2>Marques · cliquer pour renommer</h2><div className="tools">{s.brands.map(b=><button className="secondary" key={b.id} onClick={()=>{
      const v=prompt('Renommer',b.name)
      if(v?.trim())void run('Marque renommée',d=>{check(!d.brands.some(r=>normalize(r.name)===normalize(v)),'Doublon');find(d.brands,b.id).name=v})
    }}>{b.name}</button>)}</div></div>
  </main>
}
export function Settings(){
  const {s,run,reset,site}=useStore()
  const [config,set]=useState(s.settings),[alias,edit]=useState(''),[target,point]=useState(''),[w,pick]=useState(site||s.sites[0].id)
  return <main className="page"><PageHeader title="Paramètres du stock"/>
    <div className="formgrid card p-5">
      <label>Entreprise<input className="field" value={config.company} onChange={e=>set({...config,company:e.target.value})}/></label>
      <label>TVA par défaut %<QuantityInput n={config.vat} set={vat=>set({...config,vat})}/></label>
      <label>Seuil initial par dépôt<QuantityInput n={config.minimum} set={minimum=>set({...config,minimum})}/></label>
    </div>
    <div className="card p-5 space-y-4"><h2>Alias du magasin · français, arabe tunisien et Arabizi</h2>
      <div className="tools"><WarehouseSelector value={w} set={pick}/>
        <input className="field" dir="auto" placeholder="Alias local" value={alias} onChange={e=>edit(e.target.value)}/>
        <input className="field" placeholder="Terme ou référence" value={target} onChange={e=>point(e.target.value)}/>
        <button className="secondary" disabled={!normalize(alias)||!normalize(target)} onClick={()=>{set({...config,aliases:{...config.aliases,[w+'/'+normalize(alias)]:target}});edit('');point('')}}>Ajouter</button></div>
      {Object.entries(config.aliases).filter(([key])=>key.startsWith(w+'/')).map(([key,v])=><button className="secondary" key={key} onClick={()=>{const aliases={...config.aliases};delete aliases[key];set({...config,aliases})}}>{key.split('/')[1]} → {v} ×</button>)}
    </div>
    <button className="primary" onClick={()=>run('Paramètres enregistrés',d=>{
      check(config.company.trim()&&config.vat>=0&&config.vat<=100&&config.minimum>=0&&Number.isInteger(config.minimum),'Paramètres invalides')
      d.settings=structuredClone(config)
    })}>Enregistrer les paramètres</button>
    <button className="secondary" onClick={()=>{const c=prompt('Archiver la base locale et recréer la démo ? Saisissez RÉINITIALISER');if(c)reset(c)}}>Réinitialiser la démonstration</button>
  </main>
}
export function Alerts(){
  const {s,site,siteChange,show,filter}=useStore()
  const rows=alerts(s,site).filter(a=>!filter||a.status===filter)
  return <main className="page"><PageHeader title="Alertes de stock"><WarehouseSelector value={site} set={siteChange} all/></PageHeader>
    <div className="stats">{['Rupture','Critique'].map(v=><StatCard key={v} name={v} value={rows.filter(r=>r.status===v).length}/>)}</div>
    <DataTable rows={rows} columns={[
      {name:'Référence',cell:r=><button className="link" onClick={()=>show(r.product)}>{find(s.products,r.product).ref}</button>},
      {name:'Produit',cell:r=>label(s.products,r.product)},{name:'Disponible',cell:r=>r.available},{name:'État',cell:r=>r.status},
      {name:'Demandes pertinentes',cell:r=>s.demands.filter(d=>d.product===r.product&&(!site||site===d.site)&&relevant(d)&&available(balance(s,d.site,d.product))<d.qty).length}
    ]}/>
  </main>
}
