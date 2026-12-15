import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {createElement as h} from 'react'
import {renderToStaticMarkup} from 'react-dom/server'
import {build} from 'vite'
const result=await build({
  configFile:false,logLevel:'silent',
  build:{ssr:'tests/entry.ts',write:false}
})
const dir=mkdtempSync('node_modules/.phase-test-')
writeFileSync(dir+'/entry.mjs',result.output[0].code)
const {Dashboard,Shell,money,service,products}=await import('../'+dir+'/entry.mjs')
rmSync(dir,{recursive:true})

test('Contrôle des ventes avant écriture',async()=>{
  for(const [depot,product,qty] of [[3,0,1],[0,8,1],[0,1,-1],[0,1,1.5]]){
    await assert.rejects(service.sell({depot,product,qty}),/invalide/)
  }
})
const query={depot:0,period:0}
test('Format tunisien à trois décimales',()=>{
  assert.equal(money(1250750).replace(/\s/g,' '),'1 250,750 TND')
})
test('Consolidation des trois dépôts',async()=>{
  const all=await service.load({...query,depot:3})
  const sites=await Promise.all([0,1,2].map(depot=>service.load({...query,depot})))
  for(const field of ['stock','revenue','count','due']){
    assert.equal(all[field],sites.reduce((sum,site)=>sum+site[field],0))
  }
})
test('Vente locale, historique et isolation des dépôts',async()=>{
  const yesterday={...query,period:1}
  const other={...query,depot:1}
  const before=await service.load(query)
  const previous=await service.load(yesterday)
  const second=await service.load(other)
  await service.sell({depot:0,product:0,qty:2})
  const after=await service.load(query)
  assert.equal(after.count,before.count+1)
  assert.equal(after.revenue-before.revenue,products[0].price*2)
  assert.equal(after.invoices[0][2],money(57000))
  assert.equal((await service.load(yesterday)).revenue,previous.revenue)
  assert.deepEqual(await service.load(other),second)
})
test('Rendu React du shell, des indicateurs et des graphiques',async()=>{
  const data=await service.load(query)
  const html=renderToStaticMarkup(h(Shell,{depot:0},h(Dashboard,{query,data})))
  for(const label of ['Tableau de bord','Nouvelle vente','Vue d’ensemble','Marge brute réalisée','Histogrammes','Dernières ventes','Échéances à venir','Stocks critiques','Simulation']){
    assert.ok(html.includes(label),label)
  }
  assert.equal(html.match(/<article/g).length,12)
  assert.equal(html.match(/<rect/g).length>=24,true)
})
test('CSS de production pour mobile, tablette, bureau et thème sombre',()=>{
  const file=readdirSync('dist/assets').find(name=>name.endsWith('.css'))
  const css=readFileSync('dist/assets/'+file,'utf8')
  for(const token of ['sm:grid-cols-2','lg:hidden','lg:sticky','xl:grid-cols-4','xl:grid-cols-12','dark:text-violet-300']){
    assert.ok(css.includes(token.replace(':','\\:')),token)
  }
})
