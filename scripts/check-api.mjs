import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

const env = new Map(readFileSync(new URL('../.env', import.meta.url),'utf8')
  .split(/\r?\n/).map(line=>line.split('=')))
async function read(path,key,company,status=200) {
  const headers={Accept:'application/json'}
  if (key) {
    const token=env.get(key+'_TOKEN')
    assert.ok(token,'Jeton local absent pour '+key)
    headers.Authorization='Bearer '+token
  }
  if(company) headers['X-Company-Id']=company
  const response=await fetch('http://127.0.0.1:8080/api/v1/'+path,{
    headers,redirect:'error',signal:AbortSignal.timeout(10000)
  })
  assert.equal(response.status,status,path+' HTTP '+response.status)
  const payload=await response.json()
  if(status!==200) assert.equal(payload.error.status,status)
  else assert.ok(payload.data,path)
  return payload.data
}
await read('health')
await read('ready')
await read('products',null,null,401)
await read('me','OWNER')
const [a]=await read('companies','OWNER')
const [b]=await read('companies','SECOND')
assert.notEqual(a.id,b.id)
await read('products','OWNER',b.id,403)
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
