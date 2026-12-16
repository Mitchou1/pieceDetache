import {useState} from 'react'
import {useStore} from '../workspace'
import {PageHeader,QuantityInput,SlideOverPanel,WarehouseSelector} from '../components'
import {Modal} from '../ui'
import {Select} from '../features/ProductForm'
import {day,stamp,methods,label,find,check} from '../domain/model'
import {money,inPeriod} from '../domain/report'
import {sum} from '../domain/finance'
import {periods} from '../service'
import {download} from '../domain/files'
import {analytics} from './analytics'
import {cashSummary,session,cash,openCash,closeCash} from './cash'
import {book,party} from './parties'
import {transitionCheque,expense} from './treasury'
import {chequeStates,type Branding} from './types'
import {Site,Stats,Register,MoneyInput,DocumentTimeline,PrintableDocument,Tabs} from './shared'

export function CashRegisterPanel(){
  const {s,run,site,siteChange}=useStore()
  const b=book(s),w=site||s.sites[0].id,current=session(s,w)
  const [amount,set]=useState(0),[note,reason]=useState(''),[type,pick]=useState('Apport'),[id,select]=useState('')
  const [counts,count]=useState<Record<string,number>>({}),[coins,units]=useState(b.coins.join(','))
  const summary=current?cashSummary(s,current.id):null,physical=sum(Object.entries(counts),([k,v])=>+k*v)
  const selected=b.sessions.find(x=>x.id===id),detail=selected?cashSummary(s,id):null
  return <main className="page">
    <PageHeader title="Caisse et trésorerie" subtitle="Espèces physiques uniquement · Simulation"><WarehouseSelector value={w} set={v=>{siteChange(v);count({});set(0);reason('')}}/></PageHeader>
    <Stats items={{Fond:money(current?.opening||0),Entrées:money(summary?.income||0),Sorties:money(summary?.out||0),'Dont remboursements':money(summary?.refund||0),Théorique:money(summary?.theoretical||0)}}/>
    <div className="card p-4 tools">
      {current?<><select className="field" value={type} onChange={e=>pick(e.target.value)}>{['Apport','Retrait','Encaissement','Décaissement','Remboursement'].map(v=><option key={v}>{v}</option>)}</select>
        <input className="field" placeholder="Motif ou référence" value={note} onChange={e=>reason(e.target.value)}/></>:<strong>Fond initial</strong>}
      <MoneyInput n={amount} set={set}/>
      <button className="primary" disabled={!!current&&!note.trim()} onClick={async()=>{
        if(await run(current?'Écriture enregistrée':'Session ouverte',(d,op)=>{
          if(current){check(amount>0,'Montant positif requis');cash(d,w,['Apport','Encaissement'].includes(type)?amount:-amount,type,note,op)}
          else openCash(d,w,amount)
        })){set(0);reason('')}
      }}>{current?'Enregistrer':'Ouvrir la caisse'}</button>
    </div>
    {current&&summary&&<details className="card p-5"><summary className="cursor-pointer font-semibold">Compter et clôturer la session</summary>
      <div className="tools py-4"><input className="field flex-1" aria-label="Coupures en millimes" value={coins} onChange={e=>units(e.target.value)}/>
        <button className="secondary" onClick={async()=>{
          if(await run('Coupures actualisées',d=>{
            const next=coins.split(',').map(Number)
            check(next.every(n=>n>0&&Number.isSafeInteger(n))&&new Set(next).size===next.length,'Coupures invalides')
            book(d).coins=next
          }))count({})
        }}>Configurer en millimes</button></div>
      <div className="stats">{b.coins.map(n=><label key={n} className="row">{money(n)}<QuantityInput n={counts[n]||0} set={v=>count({...counts,[n]:v})}/></label>)}</div>
      <div className="tools mt-5">Compté {money(physical)} · Écart {money(physical-summary.theoretical)}
        <input className="field" value={note} placeholder="Motif de l’écart" onChange={e=>reason(e.target.value)}/>
        <button className="primary" onClick={async()=>{
          if(confirm('Clôturer définitivement cette session ?')&&await run('Caisse clôturée',d=>closeCash(d,current.id,counts,note))){
            select(current.id);count({});reason('')
          }
        }}>Clôturer</button>
      </div>
    </details>}
    <Register name="Sessions" rows={b.sessions.filter(x=>x.site===w).reverse()} date={x=>x.date} fields={{Ouverture:x=>stamp(x.date),Utilisateur:x=>x.user,
      Clôture:x=>x.closed?stamp(x.closed):'Ouverte',Fond:x=>money(x.opening),Écart:x=>x.closed?money(x.counted-x.theoretical):'—'}}
      actions={x=><button className="link" onClick={()=>select(x.id)}>Journal</button>}/>
    {selected&&detail&&<SlideOverPanel title={'Session · '+stamp(selected.date)} close={()=>select('')}>
      <PrintableDocument data={{title:'Rapport de caisse',subtitle:label(s.sites,w)+' · '+selected.user+' · '+stamp(selected.date)+' · '+(selected.closed?stamp(selected.closed):'Ouverte'),
        headers:['Date','Type','Référence','Espèces'],rows:detail.moves.map(m=>[stamp(m.date),m.type,m.note,money(m.amount)]),
        totals:['Fond '+money(selected.opening),'Entrées '+money(detail.income),'Sorties '+money(detail.out),'Théorique '+money(detail.theoretical),
          ...(selected.closed?['Compté '+money(selected.counted),'Écart '+money(selected.counted-detail.theoretical)]:[])],notes:selected.reason}}/>
      <Register name="Journal de caisse" rows={detail.moves} date={m=>m.date} fields={{Date:m=>stamp(m.date),Type:m=>m.type,Montant:m=>money(m.amount),Motif:m=>m.note}}/>
    </SlideOverPanel>}
  </main>
}
export function Cheques(){
  const {s,run,site}=useStore()
  const b=book(s)
  const [id,pick]=useState(''),[mode,tab]=useState('Liste'),[state,choose]=useState(''),[month,change]=useState(day().slice(0,7))
  const all=b.cheques.filter(c=>(!site||c.site===site)&&(!state||state===c.status))
  const c=all.find(c=>c.id===id)
  const rows=all.map(c=>({...c,e:find(b.entries,c.entry)}))
  const pending=rows.filter(r=>['Enregistré','À présenter','Présenté'].includes(r.status))
  return <main className="page"><PageHeader title="Chèques et échéances" subtitle="Suivi interne uniquement · Aucune vérification bancaire"><Site/>
    <button className="primary" onClick={()=>tab('Saisie')}>+ Chèque reçu ou émis</button></PageHeader>
    <Stats items={{Attendus:money(sum(pending.filter(r=>!r.e.supplier),r=>r.e.amount)),Émis:money(sum(pending.filter(r=>r.e.supplier),r=>r.e.amount)),
      Encaissés:money(sum(rows.filter(r=>r.status==='Encaissé'&&!r.e.supplier),r=>r.e.amount)),Rejetés:rows.filter(r=>r.status==='Rejeté').length}}/>
    <Tabs values={['Liste','Calendrier','Saisie']} current={mode} set={tab}/>
    {mode==='Saisie'?<ChequeStart/>:mode==='Liste'?<Register name="Chèques" rows={rows} date={r=>r.date}
      filters={<select className="field" value={state} onChange={e=>choose(e.target.value)}><option value="">Tous</option>{chequeStates.map(v=><option key={v}>{v}</option>)}</select>}
      fields={{Référence:r=>r.ref,Banque:r=>r.bank,Tiers:r=>party(s,r.e.party,r.e.supplier).name,Sens:r=>r.e.supplier?'Émis':'Reçu',Montant:r=>money(r.e.amount),Présentation:r=>r.expected,Statut:r=>r.status}}
      actions={r=><button className="link" onClick={()=>pick(r.id)}>Suivre</button>}/>:
      <><input type="month" className="field" value={month} onChange={e=>change(e.target.value)}/>
        <div className="stats">{Array.from({length:new Date(+month.slice(0,4),+month.slice(5),0).getDate()},(_,i)=>{
          const date=month+'-'+String(i+1).padStart(2,'0')
          return <div key={date} className="card p-3"><b>{date}</b>
            {rows.filter(r=>r.expected===date).map(r=><button key={r.id} className="link block" onClick={()=>pick(r.id)}>{r.ref} · {money(r.e.amount)}</button>)}
            {b.entries.filter(e=>!e.cancelled&&!e.credit&&e.remaining&&(!site||site===e.site)&&e.due===date).map(e=><p key={e.id}>{e.ref} · {money(e.remaining)}</p>)}</div>
        })}</div></>}
    {c&&<SlideOverPanel title={c.bank+' · '+c.ref} close={()=>pick('')}>
      <p>{c.status} · {c.expected} · {c.notes}</p>
      <p>Documents · {b.allocations.filter(a=>a.credit===c.entry).map(a=>find(b.entries,a.debt).ref).join(', ')||'Avance'}</p>
      <div className="tools">{chequeStates.filter(v=>v!==c.status&&v!=='Enregistré').map(v=><button key={v} className="secondary" onClick={()=>{
        if(confirm('Passer à l’état '+v+' ?'))void run('État enregistré',d=>transitionCheque(d,c.id,v))
      }}>{v}</button>)}</div><DocumentTimeline items={c.events}/>
    </SlideOverPanel>}
  </main>
}
import {PaymentAllocationDialog} from './Finance'
import {CustomerPicker,SupplierPicker} from './shared'
function ChequeStart(){
  const {site}=useStore()
  const [supplier,side]=useState(false),[id,pick]=useState(''),[show,open]=useState(false)
  const Picker=supplier?SupplierPicker:CustomerPicker
  return <div className="tools"><label><input type="checkbox" checked={supplier} onChange={()=>{side(!supplier);pick('')}}/> Émis à un fournisseur</label>
    <Picker v={id} set={pick}/><button className="primary" disabled={!id} onClick={()=>open(true)}>Enregistrer le chèque</button>
    {show&&<PaymentAllocationDialog cheque id={id} supplier={supplier} site={site} close={()=>open(false)}/>}</div>
}
export function Expenses(){
  const {s,site,run,error}=useStore()
  const b=book(s)
  const [id,pick]=useState(''),[cat,category]=useState('')
  const [w,select]=useState(site||s.sites[0].id)
  const empty={category:b.categories[0].id,amount:0,method:'Espèces',attachment:'',note:'',recurring:false}
  const [item,set]=useState(empty)
  const {filter}=useStore()
  const rows=b.expenses.filter(e=>(!filter.startsWith('period|')||inPeriod(e.date,+filter.split('|')[1]))&&(!site||e.site===site)&&(!cat||e.category===cat)).reverse()
  const current=rows.find(r=>r.id===id)
  return <main className="page"><PageHeader title="Dépenses" subtitle="Charges opérationnelles · hors achats de marchandises"><Site/><button className="primary" onClick={()=>pick('new')}>+ Dépense</button></PageHeader>
    <Stats items={{Total:money(sum(rows,e=>e.amount)),'Ce mois':money(sum(rows.filter(e=>inPeriod(e.date,3)),e=>e.amount)),Récurrentes:rows.filter(r=>r.recurring).length}}/>
    <Register name="Dépenses" rows={rows} date={r=>r.date} filters={<Select rows={b.categories} v={cat} set={category} empty="Toutes catégories"/>}
      fields={{Date:r=>day(r.date),Catégorie:r=>label(b.categories,r.category),Montant:r=>money(r.amount),Mode:r=>r.method,Note:r=>r.note}}
      actions={r=><button className="link" onClick={()=>pick(r.id)}>Détails</button>}/>
    {id==='new'&&<Modal title="Nouvelle dépense" close={()=>pick('')}>
      <div className="grid gap-3"><WarehouseSelector value={w} set={select}/><Select rows={b.categories} v={item.category} set={v=>set({...item,category:v})}/>
        <label className="row">Charge TND<MoneyInput n={item.amount} set={amount=>set({...item,amount})}/></label>
        <select className="field" value={item.method} onChange={e=>set({...item,method:e.target.value})}>{methods.slice(0,4).map(m=><option key={m}>{m}</option>)}</select>
        <input className="field" placeholder="Objet" value={item.note} onChange={e=>set({...item,note:e.target.value})}/>
        <label><input type="checkbox" checked={item.recurring} onChange={()=>set({...item,recurring:!item.recurring})}/> Modèle mensuel</label>
        <label>Justificatif local<input type="file" accept="image/jpeg,image/png,application/pdf" onChange={e=>{
          const f=e.target.files?.[0];if(!f)return
          if(f.size>2000000||!['image/png','image/jpeg','application/pdf'].includes(f.type))return error('Image ou PDF de 2 Mo maximum')
          const r=new FileReader();r.onload=()=>set(x=>({...x,attachment:String(r.result)}));r.readAsDataURL(f)
        }}/></label>
        <button className="primary" onClick={async()=>{if(await run('Dépense enregistrée',d=>{expense(d,w,item)})){pick('');set(empty)}}}>Enregistrer</button>
      </div>
    </Modal>}
    {current&&<SlideOverPanel title={label(b.categories,current.category)} close={()=>pick('')}>
      <p>{stamp(current.date)} · {current.user} · {money(current.amount)} · {current.method} · {current.note}</p>
      {current.attachment&&<a className="link" href={current.attachment} download="justificatif">Télécharger le justificatif</a>}
      {current.recurring&&<button className="secondary" onClick={()=>run('Mensualité enregistrée',d=>{expense(d,current.site,{...current,attachment:'',recurring:false},id)})}>Comptabiliser le mois courant</button>}
      <DocumentTimeline items={rows.filter(r=>r.parent===id).map(r=>stamp(r.date)+' · '+money(r.amount))}/>
    </SlideOverPanel>}
  </main>
}
export function Profit(){
  const {s,site,filter}=useStore()
  const [period,pick]=useState(filter.startsWith('period|')?+filter.split('|')[1]:3),[cat,choose]=useState(''),[seller,select]=useState('')
  const [product,productId]=useState(s.products[0]?.id||'')
  const a=analytics(s,site,date=>inPeriod(date,period),cat,seller)
  const stats={'CA HT':money(a.ht),'Coût des ventes':money(a.cost),'Marge brute':money(a.margin),'Taux de marge':a.marginRate+' %','Taux de marque':a.markRate+' %',
    'Charges du dépôt':money(a.charges),'Résultat estimé':cat||seller?'Hors périmètre':money(a.result),'Encaissements bruts':money(a.collected)}
  const prices=s.moves.filter(m=>m.product===product&&m.type==='PURCHASE_RECEIPT'&&(!site||m.site===site)&&inPeriod(m.at,period)).map(m=>[day(m.at),Math.round(m.cost/10000)] as [string,number])
  const charts={'Évolution des ventes HT':a.turnover,'Marges mensuelles':a.margins,'Encaissements par mode':a.collections,'Dépenses par catégorie':a.spending,'Créances par ancienneté':a.aged,
    'Clients par marge':a.clients,'Fournisseurs · achats HT':a.purchases,'Évolution du coût reçu':prices}
  return <main className="page">
    <PageHeader title="Rentabilité et rapports" subtitle="Estimation locale · Les charges et règlements concernent tout le dépôt."><Site/>
      <button className="secondary" onClick={()=>download([['Indicateur','Valeur'],...Object.entries(stats),...Object.entries(charts).flatMap(([name,rows])=>rows.map(([k,v])=>[name+' · '+k,money(v)]))],'rentabilite',true)}>Excel</button>
    </PageHeader>
    <div className="tools"><select className="field" value={period} onChange={e=>pick(+e.target.value)}>{periods.map((p,i)=><option key={p} value={i}>{p}</option>)}</select>
      <Select rows={s.categories.filter(c=>!c.parent)} v={cat} set={choose} empty="Toutes les catégories"/>
      <select className="field" value={seller} onChange={e=>select(e.target.value)}><option value="">Tous les vendeurs</option>{[...new Set(s.sales.map(v=>v.user))].map(v=><option key={v}>{v}</option>)}</select>
    </div>
    <Stats items={stats}/>
    <div className="formgrid">{Object.entries(charts).map(([name,rows])=>{
      const max=Math.max(1,...rows.map(r=>Math.abs(r[1])))
      return <section className="card p-5 space-y-3" key={name}><h2>{name}</h2>
        {rows===prices&&<Select rows={s.products} v={product} set={productId}/>}
        {!rows.length&&<p className="caption">Aucune donnée sur cette période.</p>}
        {rows.slice(0,8).map(([k,v],i)=><div key={i}><div className="row text-xs">{k}<b>{money(v)}</b></div>
          <div className="bg-canvas rounded-full h-2 mt-1"><div className={'rounded-full h-full '+(v<0?'bg-red-500':'bg-brand')} style={{width:Math.abs(v)*100/max+'%'}}/></div></div>)}
      </section>
    })}</div>
    <Register name="Résultats" rows={a.rows.map((r,i)=>({...r,id:r.ref+'-'+i}))} date={r=>r.date}
      fields={{Date:r=>day(r.date),Pièce:r=>r.ref,Produit:r=>label(s.products,r.product),HT:r=>money(r.net),Coût:r=>money(r.cost),Marge:r=>money(r.net-r.cost)}}/>
  </main>
}
export function DocumentSettings(){
  const {s,run,error}=useStore()
  const [v,set]=useState(book(s).branding),[company,name]=useState(s.settings.company),[days,delay]=useState(book(s).chequeDays)
  const fields={address:'Adresse',contact:'Coordonnées',tax:'Matricule fiscal',footer:'Pied de page',terms:'Conditions commerciales'}
  return <main className="page"><PageHeader title="Modèles de documents" subtitle="Paramètres de démonstration · Validation métier requise"/>
    <div className="formgrid card p-5">
      <label>Société<input className="field" value={company} onChange={e=>name(e.target.value)}/></label>
      <label>Modèle<select className="field" value={v.template} onChange={e=>set({...v,template:e.target.value})}>{['Corporate','Industrial','Minimal'].map(n=><option key={n}>{n}</option>)}</select></label>
      {(Object.keys(fields) as (keyof typeof fields)[]).map(k=><label key={k}>{fields[k]}<input className="field" value={v[k]} onChange={e=>set({...v,[k]:e.target.value})}/></label>)}
      <label>Accent<input type="color" value={v.color} onChange={e=>set({...v,color:e.target.value})}/></label>
      <label>Présentation indicative des chèques (jours)<QuantityInput n={days} set={delay}/></label>
      <label>Logo<input type="file" accept="image/jpeg,image/png" onChange={e=>{
        const f=e.target.files?.[0];if(!f)return
        if(f.size>1000000||!['image/png','image/jpeg'].includes(f.type))return error('PNG ou JPEG de 1 Mo maximum')
        const r=new FileReader();r.onload=()=>set(x=>({...x,logo:String(r.result)}));r.readAsDataURL(f)
      }}/></label>
      {v.logo&&<button className="secondary" onClick={()=>set({...v,logo:''})}>Retirer le logo</button>}
    </div>
    <button className="primary" onClick={()=>run('Personnalisation enregistrée',d=>{
      check(company.trim()&&Number.isInteger(days)&&days>=0&&days<=3650,'Société ou délai invalide')
      d.settings.company=company;book(d).branding=structuredClone(v);book(d).chequeDays=days
    })}>Enregistrer les paramètres</button>
  </main>
}
