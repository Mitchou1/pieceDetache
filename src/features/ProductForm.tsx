import {useState} from 'react'
import {CurrencyInput,QuantityInput,SlideOverPanel,WarehouseSelector} from '../components'
import {blank,saveProduct} from '../domain/catalog'
import {cost,discount,gross,margin,markup,net} from '../domain/finance'
import {balance,StockService} from '../domain/stock'
import {entity,type Product,type Named,type ProductCompatibility,type Offer} from '../domain/model'
import {money} from '../service'
import {useStore} from '../workspace'

export function Select({rows,v,set,empty}:{rows:Named[];v:string;set:(v:string)=>void;empty?:string}){
  return <select className="field" value={v} onChange={e=>set(e.target.value)}>{empty&&<option value="">{empty}</option>}
    {rows.map(r=><option key={r.id} value={r.id}>{r.name}</option>)}</select>
}
export function ProductForm({initial,duplicate=false,close}:{initial?:Product;duplicate?:boolean;close:()=>void}){
  const {s,site,run,error,busy}=useStore()
  const editing=initial&&!duplicate
  const [p,change]=useState<Product>(()=>!initial?blank(s):duplicate?{...initial,...entity(),ref:'',barcode:'',offers:[],references:[],
    vehicles:initial.vehicles.map(v=>({...v,...entity()})),image:initial.image?{...initial.image,...entity()}:undefined}:initial)
  const patch=(fields:Partial<Product>)=>change(old=>({...old,...fields}))
  const [step,tab]=useState(0),[warehouse,pick]=useState(site||s.sites[0].id)
  const defaults=(w:string)=>editing?balance(s,w,p.id):{min:s.settings.minimum,max:0,safety:0,order:1,
    location:{...entity(),site:w,product:p.id,zone:'',rack:'',shelf:'',bin:''}}
  const [stock,update]=useState(()=>defaults(warehouse)),[qty,setQty]=useState(0)
  const [refs,setRefs]=useState(p.references.filter(r=>r.kind==='OEM').map(r=>r.value).join(', '))
  const [eq,setEq]=useState(p.references.filter(r=>r.kind==='équivalence').map(r=>r.value).join(', '))
  const fields={name:'Désignation *',ref:'Référence interne *',manufacturer:'Référence fabricant',barcode:'Code-barres',unit:'Unité de vente',aliases:'Alias séparés par une virgule',description:'Description'}
  const prices={gross:'Achat brut HT',fees:'Frais supplémentaires',price:'Prix TTC *',pro:'Prix professionnel TTC',floor:'Minimum TTC'}
  const locations={zone:'Zone',rack:'Rayon',shelf:'Étagère',bin:'Casier'}
  const levels={min:'Minimum',max:'Maximum (0 sans plafond)',safety:'Sécurité',order:'Réapprovisionnement'}
  const vehicle={make:'Marque automobile',model:'Modèle',generation:'Génération',engine:'Motorisation',start:'Année début',end:'Année fin',code:'Code moteur',notes:'Notes techniques',source:'Source obligatoire'}
  const attributes=s.categories.filter(c=>c.id===p.category||c.id===p.sub).flatMap(c=>c.attributes)
  const safe=(n:number)=>Number.isFinite(n)?Math.max(0,n):0
  async function save(){
    const references=([['OEM',refs],['équivalence',eq]] as const).flatMap(([kind,text])=>text.split(',').map(v=>v.trim()).filter(Boolean).map(value=>
      p.references.find(r=>r.kind===kind&&r.value===value)||{...entity(),kind,value}))
    if(await run('Fiche enregistrée',(draft,id)=>{
      saveProduct(draft,{...p,references})
      const engine=new StockService(draft,id)
      engine.prepare(p)
      engine.configure(warehouse,p.id,stock)
      if(!editing&&qty!==0)engine.move(warehouse,p.id,'INITIAL_STOCK',qty,'Création produit')
    }))close()
  }
  return <SlideOverPanel title={editing?'Modifier '+p.ref:'Nouveau produit'} close={close}>
    <div className="tools">{['Informations','Prix et rentabilité','Stock','Compatibilité','Fournisseurs'].map((t,i)=>
      <button className={step===i?'primary':'secondary'} key={t} onClick={()=>tab(i)}>{t}</button>)}</div>
    <div className="formgrid card p-5">
    {step===0&&<>
      {(Object.keys(fields) as (keyof typeof fields)[]).map(k=><label key={k}>{fields[k]}<input className="field" value={p[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}
      <label>Références OEM<input className="field" value={refs} onChange={e=>setRefs(e.target.value)}/></label>
      <label>Équivalences validées (références)<input className="field" value={eq} onChange={e=>setEq(e.target.value)}/></label>
      <label>Marque<Select rows={s.brands} v={p.brand} set={brand=>patch({brand})}/></label>
      <label>Catégorie<Select rows={s.categories.filter(c=>!c.parent)} v={p.category} set={category=>patch({category,sub:''})}/></label>
      <label>Sous-catégorie<Select empty="Aucune" rows={s.categories.filter(c=>c.parent===p.category)} v={p.sub} set={sub=>patch({sub})}/></label>
      {attributes.map(a=><label key={a}>{a}<input className="field" value={p.attributes[a]||''} onChange={e=>patch({attributes:{...p.attributes,[a]:e.target.value}})}/></label>)}
      <label>Photo (2 Mo maximum)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>{
        const f=e.target.files?.[0];if(!f)return
        if(f.size>2000000||!['image/jpeg','image/png','image/webp'].includes(f.type))return error('Image invalide ou trop grande')
        const reader=new FileReader()
        reader.onload=()=>patch({image:{...entity(),url:String(reader.result)}})
        reader.readAsDataURL(f)
      }}/></label>
      <label>Produit actif<input type="checkbox" checked={p.active} onChange={e=>patch({active:e.target.checked})}/></label>
    </>}
    {step===1&&<>
      {(Object.keys(prices) as (keyof typeof prices)[]).map(k=><label key={k}>{prices[k]}<CurrencyInput n={p[k]} set={v=>patch({[k]:Math.min(1e10,safe(v))})}/></label>)}
      <label>Remise fournisseur %<QuantityInput n={p.discount} step=".01" set={n=>patch({discount:Math.min(100,safe(n))})}/></label>
      <label>TVA %<QuantityInput n={p.vat} step=".01" set={n=>patch({vat:Math.min(100,safe(n))})}/></label>
      <label>Vente HT<CurrencyInput n={net(p.price,p.vat)} set={v=>patch({price:gross(Math.min(1e10,safe(v)),p.vat)})}/></label>
      <p>Achat net HT · {money(discount(p.gross,p.discount))}</p><p>Coût de revient · {money(cost(p))}</p>
      <strong>Marge · {margin(p)} %</strong><strong>Marque · {markup(p)} %</strong>
    </>}
    {step===2&&<>
      <label>Dépôt<WarehouseSelector value={warehouse} set={w=>{pick(w);update(defaults(w))}}/></label>
      {!editing&&<label>Stock initial<QuantityInput n={qty} set={setQty}/></label>}
      {(Object.keys(locations) as (keyof typeof locations)[]).map(k=><label key={k}>{locations[k]}<input className="field" value={stock.location[k]} onChange={e=>update({...stock,location:{...stock.location,[k]:e.target.value}})}/></label>)}
      {(Object.keys(levels) as (keyof typeof levels)[]).map(k=><label key={k}>{levels[k]}<QuantityInput n={stock[k]} set={n=>update({...stock,[k]:n})}/></label>)}
    </>}
    {step===3&&<>
      {p.vehicles.map(v=>{
        const edit=(fields:Partial<ProductCompatibility>)=>patch({vehicles:p.vehicles.map(r=>r.id===v.id?{...r,...fields}:r)})
        return <div key={v.id} className="formgrid col-span-full">{(Object.keys(vehicle) as (keyof typeof vehicle)[]).map(k=>
          <label key={k}>{vehicle[k]}<input className="field" value={v[k]} onChange={e=>edit({[k]:e.target.value})}/></label>)}
          <button className="link" onClick={()=>patch({vehicles:p.vehicles.filter(r=>r.id!==v.id)})}>Retirer</button></div>
      })}
      <button className="secondary" onClick={()=>patch({vehicles:[...p.vehicles,{...entity(),make:'',model:'',generation:'',engine:'',start:'',end:'',code:'',notes:'',source:''}]})}>Ajouter une compatibilité documentée</button>
    </>}
    {step===4&&<>
      {p.offers.map(o=>{
        const edit=(fields:Partial<Offer>)=>patch({offers:p.offers.map(r=>r.id===o.id?{...r,...fields}:fields.preferred?{...r,preferred:false}:r)})
        return <div key={o.id} className="formgrid col-span-full border-b border-line pb-4">
          <label>Fournisseur<Select rows={s.suppliers} v={o.supplier} set={supplier=>edit({supplier})}/></label>
          <label>Référence fournisseur<input className="field" value={o.ref} onChange={e=>edit({ref:e.target.value})}/></label>
          <label>Dernier achat HT<CurrencyInput n={o.price} set={price=>edit({price})}/></label>
          <label>Délai en jours<QuantityInput n={o.delay} set={delay=>edit({delay})}/></label>
          <label>Commande minimum<QuantityInput n={o.minimum} set={minimum=>edit({minimum})}/></label>
          <label>Préféré<input type="radio" checked={o.preferred} onChange={()=>edit({preferred:true})}/></label>
          <button className="link" onClick={()=>patch({offers:p.offers.filter(r=>r.id!==o.id)})}>Retirer</button>
        </div>
      })}
      <button className="secondary" onClick={()=>patch({offers:[...p.offers,{...entity(),supplier:s.suppliers[0].id,ref:'',price:0,minimum:1,delay:1,preferred:!p.offers.length}]})}>Associer un fournisseur</button>
    </>}
    </div>
    <div className="tools sticky bottom-0 py-3 bg-canvas"><button className="primary" disabled={busy} onClick={save}>Enregistrer la fiche</button>
      {step<4&&<button className="secondary" onClick={()=>tab(step+1)}>Suivant →</button>}</div>
  </SlideOverPanel>
}
