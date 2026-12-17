import assert from 'node:assert/strict'
import {base,tokenFor} from './api-url.mjs'

async function read(path,key,company,status=200) {
  const headers={Accept:'application/json'}
  if (key) {
    const token=tokenFor(key)
    assert.ok(token,'Jeton local absent pour '+key)
    headers.Authorization='Bearer '+token
  }
  if(company) headers['X-Company-Id']=company
  const response=await fetch(base+'/'+path,{
    headers,redirect:'error',signal:AbortSignal.timeout(10000)
  })
  assert.equal(response.status,status,path+' HTTP '+response.status)
  const payload=await response.json()
  if(status!==200) {
    const messages={400:'Bad Request',401:'Unauthorized',403:'Forbidden',404:'Not Found'}
    assert.deepEqual(payload,{error:{status,message:messages[status]}})
  }
  else assert.ok(payload.data,path)
  return payload.data
}
console.log('API PartFlow',base)
for (const path of ['health','ready']) assert.equal((await read(path)).status,'ok')
await read('products',null,null,401)
await read('me','OWNER')
const [a]=await read('companies','OWNER')
const [b]=await read('companies','SECOND')
assert.notEqual(a.id,b.id)
await read('products','OWNER',b.id,403)
await read('products','SECOND',a.id,403)
await read('products','OWNER','malformed',400)
await read('products','OWNER','00000000-0000-4000-8000-000000000099',403)
const allowed=new Set((await read('warehouses','SELLER',a.id)).map(w=>w.id))
const hidden=(await read('warehouses','OWNER',a.id)).find(w=>!allowed.has(w.id))
assert.ok(hidden)
await read('stocks?warehouse='+hidden.id,'SELLER',a.id,403)
await read('suppliers','SELLER',a.id,403)
assert.equal((await read('stores','SELLER',a.id)).length,1)
const [item]=await read('products?q=001&limit=1','OWNER',a.id)
assert.equal(item.ref,'001')
await read('products/'+item.id,'OWNER',a.id)
await read('products/'+item.id,'SECOND',b.id,404)
await read('products?limit=0','OWNER',a.id,400)
for (const path of ['warehouses','categories','brands','customers','suppliers','stocks','dashboard/summary'])
  await read(path,'OWNER',a.id)
console.log('14 routes vérifiées sur les fixtures locales')
