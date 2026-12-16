import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'vite'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {createElement as h} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const result=await build({configFile:false,logLevel:'silent',build:{ssr:'tests/commercial.ts',write:false,rolldownOptions:{output:{codeSplitting:false}}}})
const dir=mkdtempSync('node_modules/.biz-')
writeFileSync(dir+'/test.mjs',result.output[0].code)
const api=await import('../'+dir+'/test.mjs')
rmSync(dir,{recursive:true})
const demo=api.migrate(api.seed(),true)
const {entity,uid,day,terms,saveParty,book,seed,migrate,report,plusDays,openCash,closeCash,cash,cashSummary,session,transact,
  createDocument,convert,saveDocument,cancelDocument,remaining,line,invoicePOS,find,balance,available,acceptReturn,releaseQuarantine,
  basket,add,checkout,PaymentAllocationService,transitionCheque,outstanding,expense,tariff,saveRule,scale,analytics,entry,age}=api
const [site,other]=demo.sites.map(w=>w.id)
const legacy={...seed(),sites:demo.sites,products:[],stock:{},customers:[],suppliers:[],prices:[],moves:[],sales:[],demands:[]}
function fixture(){
  const s=migrate(legacy)
  const c=saveParty(s,site,false,'Garage Test',terms())
  const f=saveParty(s,site,true,'Distribution Test',terms(true))
  const p={...structuredClone(demo.products[0]),...entity(),gross:25000,price:41650,vat:19,offers:[]}
  s.products.push(p)
  new api.StockService(s,uid()).prepare(p)
  return {s,c,f,p,b:book(s),row:balance(s,site,p.id),service:new PaymentAllocationService(s)}
}
const save=(s,d)=>saveDocument(s,uid(),d,true)
function prepare(ctx,kind,qty=1,price=35000,vat=19){
  const {s,c,p,f}=ctx
  const d=createDocument(s,kind,site,['BC','BR','FF'].includes(kind)?f:c)
  d.lines=[{...line(s,d,p,qty,price),vat}]
  return d
}
function receive(ctx,n=20){return save(ctx.s,prepare(ctx,'BR',n,25000))}
function bill(ctx,amount){
  const draft=prepare(ctx,'FA',1,amount,0)
  draft.immediate=false
  const d=save(ctx.s,draft)
  return ctx.b.entries.find(e=>e.source===d.id)
}
function sendBack(ctx,d,qty=1,destination='Disponible',treatment='Réduction de dette'){
  return acceptReturn(ctx.s,uid(),{qty,destination,treatment,document:d.id,line:d.lines[0].id,reason:'Erreur de référence'})
}
function pos(ctx,payments){
  const {s,p,c}=ctx
  const cart=basket(site)
  cart.customer=c
  add(s,cart,p.id)
  return checkout(s,uid(),cart,payments.map(([method,amount])=>({...entity(),method,amount})))
}
test('Scénario complet garage, réception, commande, BL, facture, paiement et avoir · TVA 19 %',()=>{
  const ctx=fixture(),{s,c,b,p,row,service}=ctx
  assert.equal(find(s.customers,c).terms.type,'Garage')
  assert.equal(s.suppliers.length,1)
  receive(ctx)
  assert.equal(row.qty,20);assert.equal(row.average,25000*scale)
  const quote=save(s,prepare(ctx,'DV',4))
  assert.equal(row.qty,20)
  const order=save(s,convert(s,[quote],'CC'))
  assert.equal(row.reserved,4)
  const delivery=save(s,convert(s,[order],'BL'))
  const invoice=save(s,convert(s,[delivery],'FA'))
  assert.equal(row.qty,16);assert.equal(row.reserved,0)
  assert.equal(invoice.net,140000);assert.equal(invoice.total,166600)
  service.pay(site,c,false,80000,'Virement bancaire',uid())
  assert.equal(outstanding(s,c).debt,86600)
  const r=sendBack(ctx,invoice)
  assert.equal(find(b.documents,r.credit).total,41650)
  assert.equal(row.qty,17);assert.equal(outstanding(s,c).balance,44950)
  assert.equal(find(s.customers,c).balance,44950)
  assert.deepEqual(s.moves.map(m=>m.delta),[20,-4,1])
  const snapshot=report(s,site,0)
  assert.equal(snapshot.revenue,124950);assert.equal(snapshot.due,44950)
  assert.equal(snapshot.metrics.ht,105000);assert.equal(snapshot.metrics.cost,75000)
  assert.equal(snapshot.margin,30000);assert.equal(snapshot.stock,425000)
  assert.equal(snapshot.metrics.collected,80000);assert.equal(snapshot.metrics.result,30000)
  assert.throws(()=>save(s,invoice));assert.throws(()=>convert(s,[delivery],'FA'))
  assert.throws(()=>sendBack(ctx,invoice,4))
  assert.equal(s.moves.length,3)
})
test('Migration versionnée, conservation des données, aucune réinjection',()=>{
  const v1=seed(),copy=structuredClone(v1)
  const v2=migrate(v1)
  assert.deepEqual(v1,copy);assert.equal(v2.commerce.version,2)
  for(const key of ['products','stock','sales','moves','inventories','held','transfers','demands'])assert.deepEqual(v2[key],v1[key])
  for(const c of v1.customers)assert.equal(outstanding(v2,c.id).balance,c.balance)
  assert.equal(migrate(v2,true),v2)
  assert.equal(v2.commerce.documents.length,0)
  assert.ok(demo.commerce.documents.length>5)
})
test('Création, code unique, archivage et réactivation garage',()=>{
  const {s,c}=fixture()
  const t=find(s.customers,c).terms
  assert.throws(()=>saveParty(s,site,false,'Autre',t),/utilisé/)
  api.archive(s,c,false)
  assert.throws(()=>createDocument(s,'DV',site,c),/archivé/)
  api.archive(s,c,false);assert.equal(createDocument(s,'DV',site,c).party,c)
})
test('Fournisseur, comparaison sans inventer de disponibilité',()=>{
  const ctx=fixture()
  assert.deepEqual(api.compareOffers(ctx.s,ctx.p.id),[])
  receive(ctx)
  const [offer]=api.compareOffers(ctx.s,ctx.p.id)
  assert.equal(offer.price,25000);assert.equal(offer.available,undefined)
})
test('Tarifs spécifiques, seuil, validité et non-cumul',()=>{
  const {s,c,p}=fixture()
  const base={...entity(),tariff:'Public',customer:'',product:'',category:'',brand:'',qty:1,start:'',end:'',price:0,discount:10}
  saveRule(s,base)
  saveRule(s,{...base,...entity(),qty:3,customer:c,product:p.id,price:35000,discount:0})
  assert.equal(tariff(s,p,c,2).price,37485)
  assert.equal(tariff(s,p,c,3).price,35000)
  saveRule(s,{...base,...entity(),end:'2001-01-01',discount:70})
  assert.equal(tariff(s,p,c,1).price,37485)
  assert.match(api.priceWarning(s,site,c,p,5000),/négative/)
})
test('Brouillon et devis sans sortie, conversion directe une fois',()=>{
  const ctx=fixture(),{s,row}=ctx;receive(ctx)
  const draft=saveDocument(s,uid(),prepare(ctx,'DV',3))
  const quote=save(s,draft)
  assert.equal(row.qty,20)
  const invoice=convert(s,[quote],'FA')
  save(s,invoice)
  assert.equal(row.qty,17)
  assert.throws(()=>save(s,invoice))
  assert.throws(()=>convert(s,[quote],'CC'))
})
test('Commande de 6, livraison et facturation de 4, reste 16 physiques, 2 réservés et 14 disponibles',()=>{
  const ctx=fixture(),{s,row}=ctx;receive(ctx)
  const order=save(s,prepare(ctx,'CC',6))
  const partial=convert(s,[order],'BL')
  partial.lines[0].qty=4
  const delivery=save(s,partial)
  save(s,convert(s,[delivery],'FA'))
  assert.deepEqual([row.qty,row.reserved,available(row)],[16,2,14])
  assert.equal(order.status,'Partiellement livré')
  assert.equal(remaining(s,order,order.lines[0]),2)
  assert.equal(s.moves.length,2)
})
test('Annulation de commande et libération de réservation',()=>{
  const ctx=fixture();receive(ctx)
  const d=save(ctx.s,prepare(ctx,'CC',2))
  cancelDocument(ctx.s,uid(),d.id)
  assert.equal(ctx.row.reserved,0)
  assert.throws(()=>convert(ctx.s,[d],'BL'))
})
test('Facturation groupée partielle de deux BL, contrôle des reliquats',()=>{
  const ctx=fixture(),{s,row}=ctx;receive(ctx)
  const a=save(s,prepare(ctx,'BL',3)),b=save(s,prepare(ctx,'BL',2))
  const grouped=convert(s,[a,b],'FA')
  grouped.lines[0].qty=1
  const invoice=save(s,grouped)
  assert.equal(invoice.net,105000);assert.equal(row.qty,15)
  assert.equal(remaining(s,a,a.lines[0]),2)
  const rest=convert(s,[a],'FA')
  rest.lines[0].qty=3
  assert.throws(()=>save(s,rest),/reliquat/)
  rest.lines[0].qty=2;save(s,rest)
  assert.equal(report(s,site,0).metrics.ht,175000)
  assert.equal(s.moves.length,3)
})
test('Un regroupement entre deux garages est interdit',()=>{
  const ctx=fixture(),{s}=ctx;receive(ctx)
  const a=save(s,prepare(ctx,'BL'))
  ctx.c=saveParty(s,site,false,'Garage B',terms())
  const b=save(s,prepare(ctx,'BL'))
  assert.throws(()=>convert(s,[a,b],'FA'))
})
test('Réception partielle, PAMP avec frais et facture sans double entrée',()=>{
  const ctx=fixture(),{s,row}=ctx
  const order=save(s,prepare(ctx,'BC',10,20000))
  assert.equal(row.qty,0)
  const part=convert(s,[order],'BR')
  Object.assign(part.lines[0],{qty:8,fees:8000,damaged:1})
  const receipt=save(s,part)
  assert.equal(row.qty,8);assert.equal(row.average,21000*scale)
  const draft=convert(s,[receipt],'FF')
  draft.lines[0].unit=21000
  const invoice=save(s,draft)
  assert.ok(invoice.events.some(v=>v.includes('Écart')))
  assert.equal(s.moves.length,1);assert.equal(row.qty,8)
  assert.equal(report(s,site,0).metrics.owed,invoice.total)
  assert.throws(()=>convert(s,[receipt],'FF'))
})
test('Facturation POS, paiement mixte, monnaie et CA uniques',()=>{
  const ctx=fixture(),{s,c}=ctx;receive(ctx)
  const ticket=pos(ctx,[['Espèces',30000],['Carte bancaire',20000]])
  assert.equal(ticket.change,8350)
  invoicePOS(s,ticket.id,c)
  assert.equal(s.moves.length,2)
  assert.equal(report(s,site,0).revenue,41650)
  assert.equal(cashSummary(s,session(s,site).id).theoretical,21650)
  assert.throws(()=>invoicePOS(s,ticket.id,c))
})
test('500 + 300, affectation de 600 sur les factures les plus anciennes',()=>{
  const ctx=fixture(),{s,c,service}=ctx
  const a=bill(ctx,500000),b=bill(ctx,300000)
  service.pay(site,c,false,600000,'Carte bancaire',uid())
  assert.deepEqual([a.remaining,b.remaining,outstanding(s,c).balance],[0,200000,200000])
  assert.equal(report(s,site,0).due,200000)
  assert.equal(api.paymentStatus(b),'Partiellement réglé')
})
test('Affectation manuelle, rejet atomique d’un dépassement et compensation',()=>{
  const ctx=fixture(),{s,c,service}=ctx
  const d=bill(ctx,100000),prev=structuredClone(s)
  assert.throws(()=>transact(s,s.revision,uid(),'test',draft=>new PaymentAllocationService(draft).pay(site,c,false,30000,'Espèces',uid(),{[d.id]:40000})))
  assert.deepEqual(s,prev)
  const credit=service.pay(site,c,false,30000,'Espèces',uid(),{[d.id]:20000})
  assert.equal(credit.remaining,10000)
  service.reverse(credit.id,'rectification')
  assert.equal(d.remaining,100000)
  assert.throws(()=>service.reverse(credit.id,'encore'))
  assert.equal(report(s,site,0).metrics.cash,0)
})
test('Avance client disponible puis consommée sur la prochaine facture',()=>{
  const ctx=fixture(),{s,c,service}=ctx
  const credit=service.pay(site,c,false,250000,'Virement bancaire',uid(),{})
  assert.equal(bill(ctx,200000).remaining,0)
  assert.equal(credit.remaining,50000)
  assert.equal(outstanding(s,c).balance,-50000)
})
test('Avance fournisseur et facture de marchandises sans charge d’exploitation',()=>{
  const ctx=fixture(),{s,f,service}=ctx
  service.pay(site,f,true,10000,'Virement bancaire',uid(),{})
  save(s,prepare(ctx,'FF',3,20000,0))
  const a=report(s,site,0).metrics
  assert.equal(a.owed,50000);assert.equal(a.result,0)
})
test('Plafond de crédit protégé et aucune écriture partielle',()=>{
  const ctx=fixture(),{s,c}=ctx;receive(ctx)
  find(s.customers,c).terms.limit=10000
  const prev=structuredClone(s)
  assert.throws(()=>transact(s,s.revision,uid(),'facture',(draft,op)=>saveDocument(draft,op,prepare(ctx,'FA'),true)),/Plafond/)
  assert.throws(()=>pos(ctx,[['Crédit client',41650]]),/Plafond/)
  assert.deepEqual(s,prev)
})
test('Chèque attendu puis rejeté, restauration unique de la dette',()=>{
  const ctx=fixture(),{s,c,b,service}=ctx
  const d=bill(ctx,230000)
  service.pay(site,c,false,100000,'Chèque',uid(),undefined,{ref:'C-001',bank:'Démo',expected:day(),notes:''})
  assert.equal(d.remaining,130000)
  assert.equal(report(s,site,0).metrics.collected,0)
  const cheque=b.cheques[0]
  transitionCheque(s,cheque.id,'Présenté')
  transitionCheque(s,cheque.id,'Rejeté')
  assert.equal(d.remaining,230000)
  assert.throws(()=>transitionCheque(s,cheque.id,'Rejeté'))
  assert.equal(d.remaining,230000)
})
test('Avoir financier distinct d’un retour physique',()=>{
  const ctx=fixture(),{s,c,row,service}=ctx;receive(ctx)
  const d=save(s,prepare(ctx,'FA',3))
  const credit=convert(s,[d],'AV')
  credit.lines[0].qty=1
  const av=save(s,credit)
  assert.equal(row.qty,17)
  service.allocate(book(s).entries.find(e=>e.source===av.id).id)
  assert.equal(outstanding(s,c).debt,83300)
  assert.throws(()=>sendBack(ctx,d,3))
})
test('Quarantaine puis remise en stock sans double avoir',()=>{
  const ctx=fixture(),{s,row,b}=ctx;receive(ctx)
  const d=save(s,prepare(ctx,'FA'))
  const r=sendBack(ctx,d,1,'Quarantaine')
  assert.equal(row.qty,19)
  releaseQuarantine(s,uid(),r.id,'Disponible')
  assert.equal(row.qty,20)
  assert.throws(()=>releaseQuarantine(s,uid(),r.id,'Disponible'))
  assert.equal(b.returns.length,1)
  assert.equal(report(s,site,0).margin,0)
})
test('Retour fournisseur sur coût reçu et dette ajustée',()=>{
  const ctx=fixture(),{s,row,f}=ctx
  const ff=save(s,convert(s,[receive(ctx)],'FF'))
  sendBack(ctx,ff,2,'Retour fournisseur')
  assert.equal(row.qty,18);assert.equal(row.average,25000*scale)
  assert.equal(outstanding(s,f).debt,535500)
})
test('Ouverture de caisse, apport, retrait, écart et clôture immuable',()=>{
  const {s}=fixture()
  closeCash(s,session(s,site).id,{},'')
  const r=openCash(s,site,100000)
  cash(s,site,50000,'Apport','test',uid())
  cash(s,site,-20000,'Retrait','test',uid())
  assert.equal(cashSummary(s,r.id).theoretical,130000)
  assert.throws(()=>closeCash(s,r.id,{'50000':2},''),/écart/)
  closeCash(s,r.id,{'50000':2,'20000':1},'écart observé')
  assert.equal(r.counted-r.theoretical,-10000)
  assert.throws(()=>cash(s,site,1,'Apport','test',uid()))
  assert.throws(()=>closeCash(s,r.id,{},'test'))
})
test('Dépenses, résultat et absence de double déduction de marchandises',()=>{
  const ctx=fixture(),{s,b}=ctx;receive(ctx)
  save(s,prepare(ctx,'FA',4))
  const r=expense(s,site,{category:b.categories[0].id,method:'Espèces',amount:12000,note:'Démo',recurring:true,attachment:''})
  assert.throws(()=>expense(s,site,r,r.id))
  const a=analytics(s,site,()=>true)
  assert.equal(a.margin,40000);assert.equal(a.result,28000);assert.equal(a.cash,-12000)
})
test('Balance âgée et bornes calendaires',()=>{
  for(const [n,expected] of [[0,'Non échu'],[1,'1–30 j'],[30,'1–30 j'],[31,'31–60 j'],[61,'61–90 j'],[91,'> 90 j']]){
    assert.equal(age({due:plusDays(day(),-n)}),expected)
  }
})
test('Rejeu idempotent d’un règlement',()=>{
  const ctx=fixture(),{s,c}=ctx
  bill(ctx,5000)
  const op=uid(),fn=d=>new PaymentAllocationService(d).pay(site,c,false,2000,'Espèces',op)
  const first=transact(s,s.revision,op,'règlement',fn)
  const second=transact(first,s.revision,op,'règlement',fn)
  assert.equal(outstanding(second,c).debt,3000)
  assert.equal(second.commerce.cash.length,1)
})
test('PDF multi-page dans les trois modèles',()=>{
  const data={title:'Facture FA-EXEMPLE',subtitle:'Garage de démonstration',headers:['Référence','Désignation','PU HT','Quantité','Total TTC'],
    rows:Array.from({length:90},(_,i)=>['DEMO-'+i,'Filtre à huile',api.money(35000),'1',api.money(41650)]),
    totals:['Total HT 3 150,000 TND','TVA 598,500 TND','Total TTC 3 748,500 TND']}
  for(const template of ['Corporate','Industrial','Minimal']){
    const doc=api.buildPdf('Pièces Démo TN',{...demo.commerce.branding,template},data)
    assert.ok(doc.getNumberOfPages()>1)
    const pdf=Buffer.from(doc.output('arraybuffer'))
    assert.equal(pdf.toString('ascii',0,4),'%PDF')
    if(process.env.PDF_DIR)writeFileSync(process.env.PDF_DIR+'/'+template+'.pdf',pdf)
  }
})
test('Rendu React des nouveaux écrans commerciaux',()=>{
  globalThis.localStorage={getItem:()=>null}
  for(const [component,page] of [['Partners','Clients & garages'],['Partners','Fournisseurs'],['Documents','Documents clients'],['Documents','Achats'],['Documents','Retours & avoirs'],['Finance','Crédits & règlements'],['Profit','Rentabilité'],['Expenses','Dépenses'],['Cheques','Chèques et échéances'],['CashRegisterPanel','Caisse et trésorerie'],['DocumentSettings','Modèles PDF']]){
    const html=renderToStaticMarkup(h(api.Context.Provider,{value:{s:demo,site,filter:'',page}},h(api[component])))
    assert.ok(html.length>300,page)
    assert.ok(!html.includes('NaN'),page)
  }
})

test('Avoir sur facture POS sans deuxième sortie',()=>{
  const ctx=fixture(),{s,c}=ctx;receive(ctx)
  const ticket=pos(ctx,[['Carte bancaire',41650]])
  const invoice=invoicePOS(s,ticket.id,c)
  save(s,convert(s,[invoice],'AV'))
  assert.equal(s.moves.length,2)
  assert.equal(report(s,site,0).revenue,0)
})
test('Retour non payé sans retrait indu de la caisse',()=>{
  const ctx=fixture(),{s}=ctx;receive(ctx)
  const invoice=save(s,prepare(ctx,'FA'))
  cash(s,site,100000,'Apport','Fond',uid())
  assert.throws(()=>transact(s,s.revision,uid(),'Retour',draft=>sendBack({s:draft},invoice,1,'Disponible','Remboursement')),/Soldez/)
  assert.equal(s.moves.length,2)
  assert.equal(ctx.b.returns.length,0)
})
test('Chèque POS encaissé à la date effective puis rejeté une seule fois',()=>{
  const ctx=fixture(),{s,c,p,b}=ctx;receive(ctx)
  const cart=basket(site);cart.customer=c;add(s,cart,p.id)
  const ticket=checkout(s,uid(),cart,[{...entity(),method:'Chèque',amount:41650,bank:'Test',reference:'CH1'}])
  const ch=b.cheques[0]
  assert.equal(report(s,site,0).metrics.collected,0)
  transitionCheque(s,ch.id,'Présenté')
  transitionCheque(s,ch.id,'Encaissé')
  assert.equal(analytics(s,site,date=>date===ch.cleared).collected,41650)
  assert.throws(()=>api.uniqueCheque(s,' TEST','ch1 '))
  transitionCheque(s,ch.id,'Rejeté')
  assert.equal(ticket.due,41650)
  assert.equal(report(s,site,0).metrics.due,41650)
  assert.throws(()=>transitionCheque(s,ch.id,'Rejeté'))
})
test('Reprise v1 sur double IndexedDB, archive intacte et relecture après dépense',async()=>{
  const store=new Map()
  // Double local de la frontière IDB. Le test navigateur vérifie le vrai moteur.
  const db={transaction(){
    const tx={abort(){tx.onabort()},objectStore(){return {
      get(key){const r={result:structuredClone(store.get(key))};queueMicrotask(()=>{r.onsuccess();tx.oncomplete()});return r},
      put(v,k){store.set(k,structuredClone(v))},add(v,k){store.set(k,structuredClone(v))}
    }}}
    return tx
  }}
  globalThis.indexedDB={open(){const r={result:db};queueMicrotask(()=>r.onsuccess());return r}}
  const old=await new api.LocalRepository(()=>legacy).read()
  const repo=()=>new api.LocalRepository(()=>{throw Error('Réinjection')},'test',migrate)
  const current=await repo().read()
  assert.deepEqual(store.get(old.company+'-v1-'+old.revision),old)
  const saved=await repo().commit(current.revision,uid(),'Dépense',s=>expense(s,site,{
    category:book(s).categories[0].id,amount:5000,method:'Carte bancaire',note:'Test',attachment:'',recurring:false}))
  assert.deepEqual(await repo().read(),saved)
  assert.equal(store.size,2)
})
test('Relevé POS avec part comptant, crédit et facture liée sans doublon',()=>{
  const ctx=fixture(),{s,c,service}=ctx;receive(ctx)
  const v=pos(ctx,[['Carte bancaire',20000],['Crédit client',21650]])
  invoicePOS(s,v.id,c)
  service.pay(site,c,false,10000,'Carte bancaire',uid())
  const st=api.statement(s,c,false)
  assert.equal(st.billed,41650)
  assert.equal(st.paid,30000)
  assert.equal(st.balance,11650)
  assert.equal(st.lines.length,2)
})
test('Prévisualisation 4A sans mutation et détection des doublons',async()=>{
  const {preview}=await import('../scripts/indexeddb-export.mjs')
  const state=structuredClone(demo)
  const payload={format:'partflow/1',version:2,revision:state.revision,state}
  assert.deepEqual(preview(payload).errors,[])
  assert.deepEqual(state,demo)
  state.products.push(state.products[0])
  assert.ok(preview(payload).errors.length)
})
