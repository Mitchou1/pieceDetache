import {useState} from 'react'
import {PageHeader,QuantityInput,SlideOverPanel,ProductSearch} from '../components'
import {Select} from '../features/ProductForm'
import {useStore} from '../workspace'
import {check,day,entity,find,label,methods,type State} from '../domain/model'
import {money,inPeriod} from '../domain/report'
import {sum} from '../domain/finance'
import {csv,xlsx,download} from '../domain/files'
import {search} from '../domain/search'
import {clientTypes,tariffs,type Terms,type CustomerPriceList} from './types'
import {terms,book,archive,saveParty,party,type Partner} from './parties'
import {facts} from './analytics'
import {outstanding} from './ledger'
import {AccountStatement,PaymentAllocationDialog} from './Finance'
import {Stats,Tabs,MoneyInput,Register,CustomerPicker,Site} from './shared'
import {compareOffers,updateOffer} from './offers'
import {saveRule} from './pricing'

const fields={code:'Code',legal:'Raison sociale',phone:'Téléphone',secondary:'Téléphone secondaire',email:'Email',
  street:'Adresse',city:'Ville',region:'Gouvernorat',zip:'Code postal',tax:'Matricule fiscal',registry:'Registre de commerce',contact:'Contact commercial',notes:'Notes internes'}
const car={make:'Marque',model:'Modèle',year:'Année',motor:'Motorisation',parts:'Références achetées',notes:'Notes techniques'}
function PartnerPanel({initial,supplier,close}:{initial?:Partner;supplier:boolean;close:()=>void}){
  const {s,site,run,go}=useStore()
  const [name,set]=useState(initial?.name||''),[t,edit]=useState(initial?.terms||terms(supplier)),[tab,choose]=useState('Informations'),[pay,start]=useState(false)
  const patch=(v:Partial<Terms>)=>edit({...t,...v})
  const id=initial?.id||'',b=book(s)
  const tabs=['Informations','Conditions',...(!supplier?['Véhicules']:[]),...(id?['Historique','Situation financière',...(supplier?['Produits','Commandes','Factures','Paiements','Avoirs','Retours','Évolution des prix']:[])]:[])]
  const docs=b.documents.filter(d=>d.party===id)
  const items=docs.filter(d=>tab==='Historique'||tab==='Commandes'&&d.kind==='BC'||tab==='Factures'&&d.kind==='FF'||tab==='Avoirs'&&d.kind==='AF')
  const rows=outstanding(s,id).rows
  return <SlideOverPanel title={initial?.name||'Nouvelle fiche'} close={close}>
    <Tabs values={tabs} current={tab} set={choose}/>
    {tab==='Informations'&&<div className="formgrid card p-4">
      <label>Nom<input className="field" value={name} onChange={e=>set(e.target.value)}/></label>
      {!supplier&&<label>Type<select className="field" value={t.type} onChange={e=>patch({type:e.target.value})}>{clientTypes.map(v=><option key={v}>{v}</option>)}</select></label>}
      {(Object.keys(fields) as (keyof typeof fields)[]).map(k=><label key={k}>{fields[k]}<input className="field" value={t[k]} onChange={e=>patch({[k]:e.target.value})}/></label>)}
    </div>}
    {tab==='Conditions'&&<div className="formgrid card p-4">
      <label>Solde initial TND<MoneyInput disabled={!!id} n={t.initial} set={initial=>patch({initial})}/></label>
      <label>Remise %<QuantityInput step=".01" n={t.discount} set={discount=>patch({discount})}/></label>
      <label>Délai de paiement (jours)<QuantityInput n={t.days} set={days=>patch({days})}/></label>
      <label>Règlement préféré<select className="field" value={t.preferred} onChange={e=>patch({preferred:e.target.value})}>{methods.map(v=><option key={v}>{v}</option>)}</select></label>
      {supplier?<label>Délai de livraison (jours)<QuantityInput n={t.lead} set={lead=>patch({lead})}/></label>:<>
        <label>Tarif<select className="field" value={t.tariff} onChange={e=>patch({tariff:e.target.value})}>{tariffs.map(v=><option key={v}>{v}</option>)}</select></label>
        <label>Remise maximale %<QuantityInput n={t.maxDiscount} set={maxDiscount=>patch({maxDiscount})}/></label>
        <label>Plafond de crédit (0 illimité)<MoneyInput n={t.limit} set={limit=>patch({limit})}/></label>
        <label>Vente à crédit<input type="checkbox" checked={t.credit} onChange={()=>patch({credit:!t.credit})}/></label>
      </>}
    </div>}
    {tab==='Véhicules'&&<>
      {t.vehicles.map(v=><div className="formgrid card p-4" key={v.id}>{(Object.keys(car) as (keyof typeof car)[]).map(k=>
        <label key={k}>{car[k]}<input className="field" value={v[k]} onChange={e=>patch({vehicles:t.vehicles.map(x=>x.id===v.id?{...v,[k]:e.target.value}:x)})}/></label>)}</div>)}
      <button className="secondary" onClick={()=>patch({vehicles:[...t.vehicles,{...entity(),make:'',model:'',year:'',motor:'',parts:'',notes:''}]})}>+ Véhicule</button>
    </>}
    {['Informations','Conditions','Véhicules'].includes(tab)&&<button className="primary" onClick={async()=>{
      if(await run('Fiche enregistrée',d=>{saveParty(d,site||s.sites[0].id,supplier,name,t,id)}))close()
    }}>Enregistrer la fiche</button>}
    {['Historique','Commandes','Avoirs','Factures'].includes(tab)&&<Register name="Historique tiers" rows={items} fields={{Date:d=>day(d.date),Document:d=>d.number,Statut:d=>d.status,TTC:d=>money(d.total)}}
      actions={d=><button className="link" onClick={()=>go(supplier?'Achats':'Documents clients','open|'+d.id)}>Détails</button>}/>}
    {tab==='Historique'&&!supplier&&<Register name="Tickets" rows={s.sales.filter(v=>v.customer===id)} fields={{Ticket:v=>v.number,Date:v=>day(v.at),TTC:v=>money(v.total),Statut:v=>v.voided?'Annulé':'Validé'}}/>}
    {['Retours','Historique'].includes(tab)&&<Register name="Retours du compte" rows={b.returns.filter(r=>docs.some(d=>d.id===r.document))} fields={{Date:r=>day(r.date),Qté:r=>r.qty,Motif:r=>r.reason,Destination:r=>r.destination}}/>}
    {tab==='Situation financière'&&<AccountStatement id={id} supplier={supplier}/>}
    {['Situation financière','Paiements'].includes(tab)&&<Register name="Échéancier" rows={rows} fields={{Document:r=>r.ref,Date:r=>day(r.date),Échéance:r=>r.due,Montant:r=>money(r.amount),Solde:r=>money(r.remaining)}}/>}
    {tab==='Produits'&&<Register name="Articles associés" rows={s.products.filter(p=>p.offers.some(o=>o.supplier===id))} fields={{Produit:p=>p.name,Référence:p=>p.offers.find(o=>o.supplier===id)!.ref}}/>}
    {tab==='Évolution des prix'&&<Register name="Historique achats" rows={docs.filter(d=>d.kind==='BR'&&d.status==='Validé').flatMap(d=>d.lines.map(l=>({...l,date:d.date})))} fields={{Date:l=>day(l.date),Référence:l=>l.ref,HT:l=>money(l.unit)}}/>}
    {id&&<div className="tools">
      <button className="secondary" onClick={()=>start(true)}>Règlement</button>
      {t.active&&<button className="secondary" onClick={()=>go(supplier?'Achats':'Documents clients',(supplier?'BC':'DV')+'|'+id)}>{supplier?'Commander':'Créer un devis'}</button>}
      {!supplier&&t.active&&<button className="secondary" onClick={()=>go('Vente comptoir','client|'+id)}>Vendre</button>}
      <button className="link" onClick={async()=>{if(confirm('Modifier le statut du compte ?')&&await run('Statut enregistré',d=>archive(d,id,supplier)))close()}}>{t.active?'Archiver':'Réactiver'}</button>
    </div>}
    {pay&&<PaymentAllocationDialog site={site} id={id} supplier={supplier} close={()=>start(false)}/>}
  </SlideOverPanel>
}
function Comparator({close}:{close:()=>void}){
  const {s,run}=useStore()
  const [q,set]=useState(''),[id,pick]=useState(s.products[0]?.id||'')
  return <SlideOverPanel title="Comparer les fournisseurs" close={close}>
    <ProductSearch q={q} set={set}/><Select rows={search(s,q).map(r=>r.p)} v={id} set={pick}/>
    <p>Tri par colonne. Le coût total est le prix net plus les frais connus. La fiabilité indique les commandes reçues intégralement.</p>
    {id&&<Register name="Offres" rows={compareOffers(s,id)} fields={{Fournisseur:o=>o.name,Référence:o=>o.ref,'HT net (millimes)':o=>o.price,
      Frais:o=>o.fees===undefined?'Inconnus':money(o.fees),'Coût TND':o=>o.total/1000,Date:o=>o.at?day(o.at):'Inconnue',
      Disponible:o=>o.available??'Inconnu',Minimum:o=>o.minimum,Délai:o=>o.delay,Fiabilité:o=>o.record}} actions={o=><button className="link" onClick={()=>{
        const fees=prompt('Frais en millimes (vide si inconnus)',String(o.fees??''));if(fees===null)return
        const n=prompt('Unités disponibles (vide si inconnues)',String(o.available??''));if(n===null)return
        void run('Offre mise à jour',d=>updateOffer(d,id,o.id,{fees:fees?+fees:undefined,available:n?+n:undefined}))
      }}>Préciser</button>}/>}
  </SlideOverPanel>
}
export function Prices({close}:{close:()=>void}){
  const {s,run}=useStore()
  const [r,set]=useState<CustomerPriceList>({...entity(),tariff:'Garage',customer:'',category:'',brand:'',product:'',qty:1,start:'',end:'',price:0,discount:0})
  const patch=(v:Partial<CustomerPriceList>)=>set({...r,...v})
  return <SlideOverPanel title="Tarifs professionnels" close={close}>
    <div className="formgrid card p-4">
      <label>Tarif<select className="field" value={r.tariff} onChange={e=>patch({tariff:e.target.value})}>{tariffs.map(t=><option key={t}>{t}</option>)}</select></label>
      <label>Client prioritaire facultatif<CustomerPicker v={r.customer} set={customer=>patch({customer})}/></label>
      <label>Produit<Select rows={s.products} v={r.product} set={product=>patch({product})} empty="Tous"/></label>
      <label>Marque<Select rows={s.brands} v={r.brand} set={brand=>patch({brand})} empty="Toutes"/></label>
      <label>Catégorie<Select rows={s.categories} v={r.category} set={category=>patch({category})} empty="Toutes"/></label>
      <label>Dès<QuantityInput n={r.qty} set={qty=>patch({qty})}/></label>
      <label>Prix fixe TTC<MoneyInput n={r.price} set={price=>patch({price})}/></label>
      <label>Ou remise %<QuantityInput step=".01" n={r.discount} set={discount=>patch({discount})}/></label>
      <label>Du<input type="date" className="field" value={r.start} onChange={e=>patch({start:e.target.value})}/></label>
      <label>Au<input type="date" className="field" value={r.end} onChange={e=>patch({end:e.target.value})}/></label>
    </div>
    <button className="primary" onClick={async()=>{if(await run('Tarif enregistré',d=>saveRule(d,r)))patch(entity())}}>Enregistrer le tarif</button>
    <Register name="Tarifs" rows={book(s).rules} fields={{Tarif:x=>x.customer?label(s.customers,x.customer):x.tariff,Produit:x=>label(s.products,x.product),Qté:x=>x.qty,Prix:x=>x.price?money(x.price):x.discount+' %'}} actions={x=><button className="link" onClick={()=>set(x)}>Modifier</button>}/>
  </SlideOverPanel>
}
const template=['Code','Nom','Type','Téléphone','Ville','Matricule fiscal']
export function Partners(){
  const {s,site,page,run,error}=useStore(),supplier=page==='Fournisseurs'
  const [id,select]=useState(''),[status,choose]=useState('Tous'),[type,kind]=useState('')
  const list:Partner[]=supplier?s.suppliers:s.customers
  const b=book(s),history=facts(s,site)
  const entries=b.entries.filter(e=>e.supplier===supplier&&(!site||site===e.site)&&!e.cancelled)
  const docs=b.documents.filter(d=>!site||d.site===site)
  const rows=list.map(c=>{
    const sales=history.filter(v=>v.party===c.id)
    const invoices=docs.filter(d=>d.party===c.id&&['FF','AF'].includes(d.kind)&&d.status==='Validé')
    return {...c,t:c.terms!,amount:supplier?sum(invoices,d=>d.kind==='FF'?d.total:-d.total):sum(sales,r=>r.total),
      last:(supplier?invoices.map(d=>d.date):sales.map(r=>r.date)).sort().at(-1),due:outstanding(s,c.id,site).balance}
  })
  async function upload(f:File){
    try{
      const data=f.name.endsWith('.xlsx')?xlsx(new Uint8Array(await f.arrayBuffer())):csv(await f.text())
      check(data.length>1&&data[0][0]==='Code','Utilisez le modèle des tiers')
      await run('Import terminé',d=>{
        for(const [code,name,type,phone,city,tax] of data.slice(1))saveParty(d,site||d.sites[0].id,supplier,name,{...terms(supplier),code,type,phone,city,tax})
      })
    }catch(e){error(String(e))}
  }
  return <main className="page"><PageHeader title={page} subtitle="Coordonnées, conditions et historique des comptes">
    <Site/><button className="secondary" onClick={()=>select('options')}>{supplier?'Comparer les offres':'Tarifs professionnels'}</button>
    <button className="primary" onClick={()=>select('new')}>+ {supplier?'Fournisseur':'Client'}</button>
  </PageHeader>
    <Stats items={{Actifs:rows.filter(r=>r.t.active).length,
      ...(supplier?{'Achats du mois':money(sum(docs.filter(d=>d.kind==='FF'&&d.status==='Validé'&&inPeriod(d.date,3)),d=>d.total))}:{'Nouveaux ce mois':rows.filter(r=>r.t.created.startsWith(day().slice(0,7))).length}),
      [supplier?'À payer':'À encaisser']:money(sum(entries.filter(e=>!e.credit),e=>e.remaining)),
      Échu:money(sum(entries.filter(e=>!e.credit&&e.due<day()),e=>e.remaining)),
      'Avoirs disponibles':money(sum(entries.filter(e=>e.type==='Avoir'),e=>e.remaining)),
      ...(supplier?{'Commandes en attente':docs.filter(d=>d.kind==='BC'&&['Validé','Partiellement livré'].includes(d.status)).length}:{'Plafond dépassé':rows.filter(r=>r.t.limit&&r.due>r.t.limit).length})}}/>
    <div className="tools"><Tabs values={['Tous','Actifs','Archivés']} current={status} set={choose}/>
      <button className="secondary" onClick={()=>download([template,['CODE-1','Établissement démo',supplier?'Fournisseur':'Garage','','Tunis','']],'modele-tiers',true)}>Modèle Excel</button>
      <label className="secondary cursor-pointer">Importer<input type="file" hidden accept=".csv,.xlsx" onChange={e=>{if(e.target.files?.[0])void upload(e.target.files[0])}}/></label>
    </div>
    <Register name={page} rows={rows.filter(r=>(status==='Tous'||r.t.active===(status==='Actifs'))&&(!type||r.t.type===type))}
      filters={!supplier&&<select className="field" value={type} onChange={e=>kind(e.target.value)}><option value="">Tous types</option>{clientTypes.map(v=><option key={v}>{v}</option>)}</select>}
      fields={{Code:r=>r.t.code,Nom:r=>r.name,Type:r=>r.t.type,Téléphone:r=>r.t.phone,MF:r=>r.t.tax,Ville:r=>r.t.city,Dernier:r=>r.last?day(r.last):'—',
        [supplier?'Achats':'CA']:r=>money(r.amount),Solde:r=>money(r.due),Plafond:r=>r.t.limit?money(r.t.limit):'—',Statut:r=>r.t.active?'Actif':'Archivé'}}
      actions={r=><button className="link" onClick={()=>select(r.id)}>Fiche</button>}/>
    {id==='options'?(supplier?<Comparator close={()=>select('')}/>:<Prices close={()=>select('')}/>):id&&<PartnerPanel supplier={supplier} initial={list.find(c=>c.id===id)} close={()=>select('')}/>}
  </main>
}
