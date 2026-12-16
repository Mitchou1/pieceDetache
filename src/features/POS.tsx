import {reprice,tariff,priceWarning} from '../commercial/pricing'
import {useState,useEffect} from 'react'
import {motion} from 'motion/react'
import {ConfirmationDialog,CurrencyInput,PageHeader,ProductSearch,ProductThumbnail,QuantityInput,StockIndicator,WarehouseSelector,EmptyState} from '../components'
import {Modal} from '../ui'
import {money} from '../service'
import {useStore} from '../workspace'
import {add,basket,hold} from '../domain/sales'
import {balance,available} from '../domain/stock'
import {totals} from '../domain/finance'
import {search} from '../domain/search'
import {find,label,type Cart,type Line} from '../domain/model'
import {Select} from './ProductForm'
import {PaymentPanel,Ticket} from './Payments'

const defaults:Record<string,string>={'Rechercher':'F2','Client':'F3','Quantité':'F4','Attente':'F8','Paiement':'F9'}
function KeyboardShortcutsDialog({keys,change,close}:{keys:typeof defaults;change:(k:typeof defaults)=>void;close:()=>void}){
  return <Modal title="Raccourcis · Échap pour fermer" close={close}>
    {Object.entries(keys).map(([name,key])=><label key={name} className="row py-2">{name}
      <input className="field w-32" readOnly value={key} onKeyDown={e=>{
        if(!/^F\d+$/.test(e.key))return
        e.preventDefault()
        if(!Object.values(keys).includes(e.key))change({...keys,[name]:e.key})
      }}/></label>)}
    <button className="link" onClick={()=>change(defaults)}>Rétablir les touches par défaut</button>
  </Modal>
}
export function POS(){
  const {s,site,filter,run,lost,error,currentCart,siteChange}=useStore()
  const [q,set]=useState(''),[brand,mark]=useState(''),[cat,category]=useState(''),[mode,view]=useState('Tous')
  const [fav,favorite]=useState<string[]>(JSON.parse(localStorage.posFav||'[]'))
  const [keys,bind]=useState<typeof defaults>(JSON.parse(localStorage.keys||'null')||defaults)
  const [cart,update]=useState(()=>{
    const c=basket(site||s.sites[0].id)
    if(filter.startsWith('client|'))c.customer=filter.split('|')[1]
    if(filter&&s.products.some(p=>p.id===filter&&p.active)&&available(balance(s,c.site,filter))>0)add(s,c,filter)
    return c
  })
  const [panel,open]=useState(''),[full,focus]=useState(false),[ticket,print]=useState(''),[customer,lookup]=useState('')
  useEffect(()=>{
    if(!currentCart)return
    currentCart.current=cart
    return ()=>{currentCart.current=null}
  },[cart,currentCart])
  useEffect(()=>{
    if(!cart.lines.length&&site&&cart.site!==site)update(basket(site))
  },[site])
  const recent=Array.from(new Set(s.sales.filter(v=>v.site===cart.site&&!v.voided).reverse().flatMap(v=>v.lines.map(l=>l.product)))).slice(0,18)
  const pool=s.products.filter(p=>p.active&&(!cat||p.category===cat)&&(!brand||p.brand===brand)&&(mode==='Tous'||(mode==='Favoris'?fav:recent).includes(p.id)))
  const results=search(s,q,cart.site,pool)
  if(!q&&mode==='Récents')results.sort((a,b)=>recent.indexOf(a.p.id)-recent.indexOf(b.p.id))
  const total=totals(cart,s.products)
  function put(id:string){
    try{
      const next=structuredClone(cart)
      add(s,next,id)
      const selected=next.lines.find(l=>l.product===id)!
      Object.assign(selected,tariff(s,find(s.products,id),cart.customer,selected.qty))
      totals(next,s.products);update(next);set('')
      document.getElementById('pos-search')?.focus()
    }catch(e){error((e as Error).message)}
  }
  function edit(id:string,fields:Partial<Line>){
    if(fields.qty!==undefined&&(!Number.isSafeInteger(fields.qty)||fields.qty<0)){
      error('La quantité doit être un entier positif.')
      return
    }
    const current=find(cart.lines,id)
    if(fields.qty!==undefined)Object.assign(fields,tariff(s,find(s.products,current.product),cart.customer,fields.qty))
    else if(fields.price!==undefined)fields.priceOrigin='Manuel'
    const next={...cart,lines:cart.lines.map(l=>l.id===id?{...l,...fields}:l)}
    try{
      totals(next,s.products)
      update(next)
    }catch{error('Montant ou quantité invalide. Vérifiez les lignes du panier.')}
  }
  async function park(next:Cart=basket(cart.site)){
    if(cart.lines.length&&!await run('Panier en attente',d=>hold(d,cart)))return
    siteChange(next.site);update(structuredClone(next));lookup('');open('')
  }
  function action(name:string){
    if(name==='Attente')void park()
    else if(name==='Paiement'){if(total.total)open(name)}
    else document.getElementById(name==='Rechercher'?'pos-search':name==='Client'?'pos-client':'pos-qty')?.focus()
  }
  useEffect(()=>{
    function shortcut(e:KeyboardEvent){
      if(document.querySelector('dialog[open]'))return
      if(e.key==='Escape'){open('');focus(false);return}
      const key=Object.keys(keys).find(k=>keys[k]===e.key)
      if(key){e.preventDefault();action(key)}
    }
    window.addEventListener('keydown',shortcut)
    return ()=>window.removeEventListener('keydown',shortcut)
  })
  async function clear(){
    if(s.held.some(h=>h.id===cart.id)&&!await run('Panier vidé',d=>{d.held=d.held.filter(h=>h.id!==cart.id)}))return
    update(basket(cart.site));lookup('');open('')
  }
  return <main className={'page '+(full?'focus-mode':'')}>
    <PageHeader title="Vente comptoir" subtitle={'Caisse locale · '+label(s.sites,cart.site)}>
      <WarehouseSelector value={cart.site} set={v=>cart.lines.length?error('Mettez le panier en attente avant de changer de dépôt.'):siteChange(v)}/>
      <button className="secondary" onClick={()=>open('Touches')}>Raccourcis</button>
      <button className="secondary" onClick={()=>open('Paniers')}>Reprendre ({s.held.length})</button>
      <button className="secondary" onClick={()=>focus(!full)}>{full?'Réduire':'Plein écran'}</button>
    </PageHeader>
    <div className="grid gap-4 grid-cols-1 xl:grid-cols-[minmax(0,65fr)_minmax(330px,35fr)] items-start">
      <section className="grid grid-cols-1 gap-4">
        <ProductSearch id="pos-search" autoFocus q={q} set={set} enter={()=>{
          const exact=results.filter(r=>!r.rank)
          if(q&&exact.length===1)put(exact[0].p.id)
          else error('Sélectionnez une correspondance exacte.')
        }}/>
        <div className="tools">
          <Select rows={s.categories.filter(c=>!c.parent)} v={cat} set={category} empty="Catégories"/>
          <Select rows={s.brands} v={brand} set={mark} empty="Marques"/>
          {['Tous','Favoris','Récents'].map(m=><button className={m===mode?'primary':'secondary'} key={m} onClick={()=>view(m)}>{m}</button>)}
          <button className="link" onClick={()=>lost('',q)}>+ Demande non satisfaite</button>
        </div>
        <p className="caption">{results.length} résultats · Référence, véhicule ou scan puis Entrée · 36 premiers affichés</p>
        {!results.length&&<EmptyState>Aucun article. <button className="link" onClick={()=>lost('',q)}>Enregistrer la demande</button></EmptyState>}
        <div className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3 max-h-[62vh] overflow-auto">
          {results.slice(0,36).map(({p,rank})=>{
            const b=balance(s,cart.site,p.id)
            return <article className="card p-4 space-y-2" key={p.id}>
              <div className="row"><ProductThumbnail p={p}/><span className="caption font-mono">{p.ref}</span>
                <button aria-label={'Favori '+p.ref} className="text-xl text-brand" onClick={()=>{
                  const next=fav.includes(p.id)?fav.filter(x=>x!==p.id):[...fav,p.id]
                  localStorage.posFav=JSON.stringify(next);favorite(next)
                }}>{fav.includes(p.id)?'★':'☆'}</button></div>
              <h2>{rank===2?'Suggestion · ':''}{p.name}</h2><StockIndicator row={b}/>
              <p className="caption">{s.sites.map(w=>w.name+' '+available(balance(s,w.id,p.id))).join(' · ')}</p>
              {p.references.filter(r=>r.kind==='équivalence').map(r=><button key={r.id} className="link" onClick={()=>set(r.value)}>Alternative · {r.value}</button>)}
              <div className="row flex-wrap"><b>{money(p.price)}</b>{available(b)?<button className="secondary" onClick={()=>put(p.id)}>+ Ajouter</button>:<button className="link" onClick={()=>lost(p.id)}>Demande</button>}</div>
            </article>
          })}
        </div>
      </section>
      <section className="card p-4 grid grid-cols-1 gap-3">
        <div className="row"><h2>Panier · {cart.lines.length}</h2><button className="link" onClick={()=>open('Vider')}>Vider</button></div>
        <input id="pos-client" className="field" type="search" value={customer} placeholder="Rechercher un client" onChange={e=>lookup(e.target.value)}/>
        <Select rows={s.customers.filter(c=>c.id===cart.customer||c.terms?.active!==false&&c.name.toLowerCase().includes(customer.toLowerCase()))} v={cart.customer} set={v=>update(reprice(s,{...cart,customer:v}))} empty="Client comptoir"/>
        <div className="divide-y divide-line max-h-[40vh] overflow-auto">
          {!cart.lines.length&&<EmptyState>Scannez une référence ou ajoutez une pièce.</EmptyState>}
          {total.lines.map((l,i)=><motion.div key={l.id} initial={{opacity:.5,x:8}} animate={{opacity:1,x:0}} className="py-3 space-y-2">
            <div className="row"><b>{l.name}</b><button className="link" onClick={()=>update({...cart,lines:cart.lines.filter(x=>x.id!==l.id)})}>Retirer</button></div>
            <p className="caption">{l.priceOrigin||'Public'} · <strong className="text-accent">{priceWarning(s,cart.site,cart.customer,find(s.products,l.product),Math.round(l.total/Math.max(1,l.qty)))}</strong></p>
            <div className="grid grid-cols-3 gap-2 caption">
              <label>Qté<QuantityInput id={i===0?'pos-qty':undefined} min="1" n={l.qty} set={n=>edit(l.id,{qty:n||0})}/></label>
              <label>Prix TTC<CurrencyInput n={l.price} set={n=>edit(l.id,{price:n||0})}/></label>
              <label>Remise %<QuantityInput n={l.discount} step=".01" set={n=>edit(l.id,{discount:Math.min(100,Math.max(0,n||0))})}/></label>
            </div>
            <div className="row"><button className="link" disabled={!find(s.products,l.product).pro} onClick={()=>edit(l.id,{price:find(s.products,l.product).pro})}>Tarif pro</button>{money(l.total)}</div>
          </motion.div>)}
        </div>
        <label className="row">Remise globale %<QuantityInput step=".01" n={cart.discount} set={n=>update({...cart,discount:Math.max(0,Math.min(100,n||0))})}/></label>
        <div className="row caption">Total HT <span>{money(total.ht)}</span></div><div className="row caption">TVA <span>{money(total.tax)}</span></div>
        <div className="row text-xl font-bold border-t border-line pt-3">TTC<span>{money(total.total)}</span></div>
        <button className="secondary" disabled={!cart.lines.length} onClick={()=>park()}>En attente · {keys.Attente}</button>
        <button className="primary" disabled={!total.total} onClick={()=>open('Paiement')}>Paiement · {keys.Paiement}</button>
      </section>
    </div>
    {panel==='Touches'&&<KeyboardShortcutsDialog keys={keys} change={k=>{localStorage.keys=JSON.stringify(k);bind(k)}} close={()=>open('')}/>}
    {panel==='Vider'&&<ConfirmationDialog title="Vider ce panier ?" confirm={clear} close={()=>open('')}/>}
    {panel==='Paniers'&&<Modal title="Paniers en attente" close={()=>open('')}>
      {!s.held.length&&<EmptyState>Aucun panier enregistré.</EmptyState>}
      {s.held.map(h=><button key={h.id} className="secondary w-full mb-2" disabled={h.id===cart.id} onClick={()=>park(h)}>{label(s.sites,h.site)} · {h.id.slice(0,6)} · {money(totals(h,s.products).total)}</button>)}
    </Modal>}
    {panel==='Paiement'&&<PaymentPanel cart={cart} close={()=>open('')} done={id=>{print(id);open('');update(basket(cart.site));lookup('')}}/>}
    {ticket&&<Ticket sale={find(s.sales,ticket)} close={()=>{print('');document.getElementById('pos-search')?.focus()}}/>}
  </main>
}
