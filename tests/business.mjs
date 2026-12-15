import test from 'node:test'
import assert from 'node:assert/strict'
import {build} from 'vite'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {createElement as h} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
const result=await build({configFile:false,logLevel:'silent',build:{ssr:'tests/business.ts',write:false}})
const dir=mkdtempSync('node_modules/.biz-')
writeFileSync(dir+'/test.mjs',result.output[0].code)
const api=await import('../'+dir+'/test.mjs')
rmSync(dir,{recursive:true})
const {entity,uid,blank,saveProduct,StockService,balance,available,scale,margin,markup,net,gross,discount,
  search,checkout,basket,reverse,add,report,transact,transfer,dispatch,receive,countSession,saveCount,seed,
  csv,importRows,headers,workbook,hold,LocalRepository,realized,turnover,totals,day,normalize}=api
const demo=seed()
const [a,b]=demo.sites.map(w=>w.id)
const base={...demo,stock:{},products:[],prices:[],sales:[],moves:[],demands:[],customers:demo.customers.map(c=>({...c,balance:0}))}
function create(s,ref='FH-201'){
  const p={...blank(s),ref,name:'Filtre à air',barcode:'000'+ref,price:35700,gross:20000}
  saveProduct(s,p)
  new StockService(s,uid()).prepare(p)
  return p
}
const payment=(amount,method='Espèces')=>({...entity(),amount,method})
function setup(){
  const s=structuredClone(base),p=create(s),c=basket(a)
  const stock=new StockService(s,uid())
  stock.move(a,p.id,'INITIAL_STOCK',10,'Ouverture')
  add(s,c,p.id)
  return {s,p,c,stock,row:balance(s,a,p.id)}
}
test('Initialisation cohérente et rapprochement de tous les soldes',()=>{
  for(const [key,n] of Object.entries({products:500,categories:15,customers:50,suppliers:20,brands:20,moves:1000,sales:100,sites:3,demands:50}))assert.ok(demo[key].length>=n,key)
  const ledger={}
  for(const m of demo.moves){
    const k=m.site+'/'+m.product
    assert.equal(m.before,ledger[k]||0)
    ledger[k]=m.before+m.delta
    assert.equal(m.after,ledger[k])
  }
  for(const [k,row] of Object.entries(demo.stock))assert.equal(row.qty,ledger[k]||0)
  for(const c of demo.customers)assert.equal(c.balance,demo.sales.reduce((n,v)=>n+(v.customer===c.id?v.due:0),0))
})
test('Création et ouverture sur un seul dépôt',()=>{
  const {s,p,row}=setup()
  assert.equal(row.qty,10);assert.equal(balance(s,b,p.id).qty,0)
  assert.equal(s.moves[0].type,'INITIAL_STOCK')
  assert.equal(s.prices.length,1)
})
test('Doublons internes, codes-barres et référence contextualisée',()=>{
  const {s,p}=setup()
  assert.throws(()=>create(s,'fh 201'),/interne/)
  assert.throws(()=>saveProduct(s,{...p,...entity(),ref:'B'}),/barres/)
  const offer={...entity(),supplier:s.suppliers[0].id,ref:'A1',minimum:1,price:100,delay:1,preferred:true}
  saveProduct(s,{...p,offers:[offer]})
  const other=create(s,'B')
  assert.throws(()=>saveProduct(s,{...other,offers:[offer]}),/fournisseur/)
  saveProduct(s,{...other,offers:[{...offer,supplier:s.suppliers[1].id}]})
})
test('Recherche normalisée, alias et exclusion des approximations numériques',()=>{
  const {s,p}=setup()
  create(s,'FH2010')
  for(const term of ['FH-201','fh201','FH 201','FÍLTRE a air'])assert.equal(search(s,term,a)[0].p.id,p.id)
  assert.equal(search(s,'FH-202',a).length,0)
  assert.equal(search(s,'filtte',a)[0].rank,2)
  s.settings.aliases[a+'/'+normalize('فلتر')]='FH201'
  assert.equal(search(s,'فلتر',a)[0].p.id,p.id)
})
test('PAMP exact puis sortie sans modification du coût',()=>{
  const {s,p,c,row,stock}=setup()
  stock.move(a,p.id,'PURCHASE_RECEIPT',5,'Achat','BR1',26000*scale)
  assert.equal(row.qty,15);assert.equal(row.average,22000*scale)
  assert.equal(row.qty*row.average/scale,330000)
  const sale=checkout(s,uid(),c,[payment(35700)])
  assert.equal(row.average,22000*scale)
  stock.move(a,p.id,'PURCHASE_RECEIPT',8,'Achat','BR2',32000*scale)
  assert.equal(realized(sale),8000)
})
test('TVA et arrondi au millime',()=>{
  assert.equal(net(35700,19),30000);assert.equal(gross(30000,19),35700)
  assert.equal(gross(5,10),6)
})
test('Taux de marge et de marque, divisions par zéro',()=>{
  const {p}=setup()
  assert.equal(margin(p),50);assert.equal(markup(p),33.33)
  assert.equal(margin({...p,gross:0}),0);assert.equal(markup({...p,price:0}),0)
})
test('Deux remises successives et seuil de prix',()=>{
  const {s,c}=setup()
  c.discount=10;c.lines[0].discount=10
  assert.equal(totals(c,s.products).total,28917)
  s.products[0].floor=30000
  assert.throws(()=>checkout(s,uid(),c,[payment(28917)]),/minimum/)
  assert.throws(()=>discount(50,101))
})
test('Vente simple et monnaie',()=>{
  const {s,c,row}=setup()
  const sale=checkout(s,uid(),c,[payment(50000)])
  assert.equal(sale.change,14300);assert.equal(row.qty,9)
  assert.equal(s.moves.at(-1).doc,sale.number)
})
test('Crédit interdit au comptoir et solde identifié',()=>{
  const {s,c}=setup()
  const pay=[payment(35700,'Crédit client')]
  assert.throws(()=>checkout(s,uid(),c,pay),/Crédit/)
  c.customer=s.customers[0].id
  checkout(s,uid(),c,pay)
  assert.equal(s.customers[0].balance,35700)
  assert.equal(report(s,a,0).due,35700)
  reverse(s,uid(),c.id)
  assert.equal(s.customers[0].balance,0)
})
test('Règlement mixte de 250 TND',()=>{
  const {s,c}=setup()
  c.lines[0].price=250000
  const v=checkout(s,uid(),c,[payment(100000),payment(150000,'Carte bancaire')])
  assert.equal(v.due,0);assert.equal(v.payments.length,2);assert.equal(v.change,0)
})
test('Stock insuffisant sans écriture partielle après une première ligne',()=>{
  const {s,c}=setup()
  const p=create(s,'BB-11')
  c.lines.push({...c.lines[0],...entity(),product:p.id})
  const previous=structuredClone(s)
  assert.throws(()=>transact(s,s.revision,c.id,'vente',d=>checkout(d,c.id,c,[payment(71400)])),/insuffisant/)
  assert.deepEqual(s,previous)
})
test('Double validation idempotente, protection concurrente et numéro unique',()=>{
  const {s,c}=setup()
  const apply=d=>checkout(d,c.id,c,[payment(35700)])
  const one=transact(s,s.revision,c.id,'vente',apply)
  const two=transact(one,s.revision,c.id,'vente',apply)
  assert.equal(two.sales.length,1)
  assert.throws(()=>transact(two,s.revision,uid(),'vente',apply),/ailleurs/)
  assert.throws(()=>apply(two),/déjà vendu/)
})
test('Annulation par mouvement compensatoire',()=>{
  const {s,c,row}=setup()
  checkout(s,uid(),c,[payment(35700)])
  reverse(s,uid(),c.id)
  assert.equal(s.moves.at(-1).type,'SALE_REVERSAL');assert.equal(row.qty,10)
  assert.equal(report(s,a,0).revenue,0)
  assert.throws(()=>reverse(s,uid(),c.id))
})
test('Réservation et libération',()=>{
  const {s,c,p,row,stock}=setup()
  stock.reserve(a,p.id,10)
  assert.equal(row.qty,10);assert.equal(available(row),0)
  assert.throws(()=>checkout(s,uid(),c,[payment(35700)]))
  stock.release(s.reservations[0].id)
  assert.equal(available(row),10)
})
test('Retour partiel au coût initial après une nouvelle réception',()=>{
  const {s,c,p,stock}=setup()
  c.lines[0].qty=2
  const v=checkout(s,uid(),c,[payment(71400)])
  stock.move(a,p.id,'PURCHASE_RECEIPT',5,'Achat','BR',30000*scale)
  reverse(s,uid(),v.id,v.lines[0].id,1)
  assert.equal(s.moves.at(-1).cost,20000*scale)
  assert.equal(turnover(v),35700)
  assert.equal(realized(v),10000)
})
test('Transfert, conservation avec transit, réception partielle et clôture',()=>{
  const {s,p,row}=setup()
  assert.throws(()=>transfer(s,a,a,{[p.id]:5}))
  const t=transfer(s,a,b,{[p.id]:5})
  dispatch(s,uid(),t.id,'Prêt');dispatch(s,uid(),t.id,'Expédier')
  const conserved=()=>assert.equal(row.qty+balance(s,b,p.id).qty+5-t.items[0].received,10)
  conserved()
  receive(s,uid(),t.id,{[p.id]:2},'Reliquat en route')
  assert.equal(t.status,'Partiel');conserved()
  assert.throws(()=>receive(s,uid(),t.id,{[p.id]:4}))
  receive(s,uid(),t.id,{[p.id]:3})
  assert.equal(t.status,'Reçu');conserved()
  assert.throws(()=>receive(s,uid(),t.id,{[p.id]:1}))
})
test('Inventaire, brouillon, non compté puis zéro réel',()=>{
  const {s,p,row}=setup()
  const inv=countSession(s,a,[p.id],true)
  saveCount(s,uid(),inv)
  assert.throws(()=>saveCount(s,uid(),inv,true),/non compté/)
  inv.items[0].actual=0;inv.items[0].reason='Écart confirmé'
  saveCount(s,uid(),inv,true)
  assert.equal(row.qty,0);assert.equal(s.moves.at(-1).delta,-10)
})
test('Une vente pendant le comptage bloque la validation',()=>{
  const {s,p,c}=setup()
  const inv=countSession(s,a,[p.id],true)
  inv.items[0].actual=10
  checkout(s,uid(),c,[payment(35700)])
  assert.throws(()=>saveCount(s,uid(),inv,true),/pendant/)
})
test('CSV, accents, guillemets, zéros et refus de modifier un stock existant',()=>{
  const s=structuredClone(base)
  const rows=csv('0001;"Écrou; inox";009;20,00;35.5;19;5')
  const mapping=headers.map((_,i)=>i)
  assert.equal(importRows(s,uid(),a,rows,mapping,false).added,1)
  assert.equal(s.products[0].name,'Écrou; inox');assert.equal(s.products[0].price,35500)
  assert.equal(s.products[0].ref,'0001')
  assert.equal(importRows(s,uid(),a,rows,mapping,true).rejected.length,1)
  assert.equal(s.moves.length,1)
  assert.deepEqual(csv('001,"Test ""A""",2'),[['001','Test "A"','2']])
})
test('Génération du classeur de démonstration',()=>{
  const bytes=workbook([headers,['0001','Écrou & frein','001','20','35','19','5']])
  assert.equal(bytes[0],80);assert.equal(bytes[1],75)
  if(process.env.XLSX_TEST)writeFileSync(process.env.XLSX_TEST,bytes)
})
test('Dashboard après vente, aucune pollution par les demandes',()=>{
  const {s,c}=setup()
  checkout(s,uid(),c,[payment(35700)])
  const snap=report(s,a,0)
  assert.equal(snap.margin,10000);assert.equal(snap.stock,180000);assert.equal(snap.count,1)
  assert.equal(snap.trend.at(-1).value,35700)
  assert.equal(report(s,b,0).count,0)
  api.demand(s,{name:'Pièce',product:'',reason:api.reasons[1],qty:3,site:a,result:'Ouverte',vehicle:'',alternative:''})
  assert.equal(report(s,a,0).revenue,35700)
})
test('Persistance simulée du dépôt après réouverture, rollback et réinitialisation protégée',async()=>{
  const {s,c}=setup()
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
  const first=new LocalRepository(()=>s)
  const initial=await first.read()
  await first.commit(initial.revision,uid(),'Attente',d=>hold(d,c))
  const second=new LocalRepository(()=>{throw Error('Ne pas réinitialiser')})
  const restored=await second.read()
  assert.deepEqual(restored.held,[c])
  await assert.rejects(second.commit(restored.revision,uid(),'Erreur',d=>{d.products=[];throw Error('rejet')}))
  assert.deepEqual(await second.read(),restored)
  await assert.rejects(first.reset(restored.revision,'non'))
  assert.deepEqual(await first.read(),restored)
  await first.reset(restored.revision,'RÉINITIALISER')
  assert.equal(store.size,2)
})
test('Rendu statique de tous les écrans métier',()=>{
  globalThis.localStorage={getItem:()=>null}
  const value={s:demo,site:a,filter:''}
  for(const name of ['Catalog','Inventory','POS','Sales','Transfers','Movements','Taxonomy','Alerts','Settings','Demands','ProductForm','Detail']){
    const html=renderToStaticMarkup(h(api.Context.Provider,{value},h(api[name],{id:demo.products[0].id})))
    assert.ok(html.length>200,name)
    assert.ok(!html.includes('NaN'),name)
  }
})
test('Clôture avec retour physique du reliquat au dépôt de départ',()=>{
  const {s,p,row}=setup()
  const t=transfer(s,a,b,{[p.id]:8})
  dispatch(s,uid(),t.id,'Prêt')
  dispatch(s,uid(),t.id,'Expédier')
  receive(s,uid(),t.id,{[p.id]:2})
  api.returnTransit(s,uid(),t.id,'Colis refusé et revenu')
  assert.equal(row.qty,8)
  assert.equal(balance(s,b,p.id).qty,2)
  assert.equal(report(s,a,0).moving,0)
  assert.throws(()=>api.returnTransit(s,uid(),t.id,'Doublon'))
})
test('Parcours continu de la création à la clôture et à la relecture',()=>{
  let state=structuredClone(base)
  let id,transferId
  const write=(name,fn)=>{state=transact(state,state.revision,uid(),name,fn)}
  write('Création',(d,op)=>{
    const p=create(d,'T-007')
    id=p.id
    const row=balance(d,a,id)
    new StockService(d,op).configure(a,id,{...row,location:{...row.location,zone:'B',bin:'12'}})
  })
  write('Réception',(d,op)=>new StockService(d,op).move(a,id,'PURCHASE_RECEIPT',10,'Bon réception','BR-1',20000*scale))
  assert.equal(search(state,'t007',a)[0].p.id,id)
  assert.equal(search(state,'B12',a)[0].p.id,id)
  write('Vente',(d,op)=>{
    const cart=basket(a)
    add(d,cart,id)
    checkout(d,op,cart,[payment(35700)])
  })
  assert.equal(report(state,a,0).stock,180000)
  write('Préparation',d=>{transferId=transfer(d,a,b,{[id]:3}).id})
  write('Prêt',(d,op)=>dispatch(d,op,transferId,'Prêt'))
  write('Envoi',(d,op)=>dispatch(d,op,transferId,'Expédier'))
  assert.equal(report(state,'',0).moving,3)
  write('Réception',(d,op)=>receive(d,op,transferId,{[id]:3}))
  write('Comptage',(d,op)=>{
    const count=countSession(d,b,[id],false)
    count.items[0].actual=2
    count.items[0].reason='Manquant confirmé'
    saveCount(d,op,count,true)
  })
  write('Demande',d=>api.demand(d,{name:'T-007',product:id,reason:api.reasons[0],qty:5,site:b,result:'Ouverte',vehicle:'',alternative:''}))
  const final=structuredClone(state)
  assert.equal(final.audit.length,9)
  assert.equal(balance(final,b,id).qty,2)
  assert.equal(balance(final,a,id).qty,6)
  const summary=report(final,'',0)
  assert.equal(summary.stock,160000);assert.equal(summary.open,1)
  assert.equal(summary.revenue,35700);assert.equal(summary.margin,10000)
})
test('Import sélectif, mise à jour sans variation physique, lignes rejetées',()=>{
  const {s,p,row}=setup()
  const mapping=headers.map((_,i)=>i)
  mapping[1]=-1
  const result=importRows(s,uid(),a,[[p.ref,'Ignoré','','','42,5'],['NEW','Ne pas créer']],mapping,true,false)
  assert.equal(result.updated,1);assert.equal(result.ignored,1)
  assert.equal(row.qty,10);assert.equal(s.moves.length,1)
  assert.equal(s.products[0].name,p.name);assert.equal(s.products[0].price,42500)
  const rejected=importRows(s,uid(),a,[['X1','Invalide','','','12.35','','-1']],headers.map((_,i)=>i),false)
  assert.equal(rejected.rejected.length,1);assert.equal(s.products.length,1)
})
test('Demandes et attributs ajoutés sans écriture de stock',()=>{
  const {s,p}=setup()
  api.classify(s,'Attribut','Matière',p.category)
  assert.ok(s.categories[0].attributes.includes('Matière'))
  api.demand(s,{name:p.name,product:p.id,reason:api.reasons[2],qty:100,site:a,result:'Ouverte',vehicle:'',alternative:''})
  assert.equal(api.relevant(s.demands[0]),false)
  assert.equal(s.moves.length,1)
})
test('Retour fournisseur tracé au coût d’origine, sans dépassement',()=>{
  const {s,p,row,stock}=setup()
  stock.move(a,p.id,'PURCHASE_RECEIPT',5,'Réception','BR-20',26000*scale)
  const receipt=s.moves.at(-1)
  stock.returnPurchase(receipt.id,5,'Article non conforme')
  assert.equal(row.average,20000*scale)
  assert.equal(row.qty,10)
  assert.equal(s.moves.at(-1).origin,receipt.id)
  assert.throws(()=>stock.returnPurchase(receipt.id,1,'Doublon'))
})
