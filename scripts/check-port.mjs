import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolveConfig} from 'vite'
import {base} from './api-url.mjs'

const port=process.env.PARTFLOW_API_PORT
const url='http://127.0.0.1:'+port
const config=JSON.parse(readFileSync(0,'utf8'))
const [binding]=config.services.api.ports
assert.equal(binding.host_ip,'127.0.0.1')
assert.equal(Number(binding.target),8000)
assert.equal(String(binding.published),port)
const vite=await resolveConfig({},'serve')
assert.equal(vite.server.proxy['/api/v1'],url)
assert.equal(base,url+'/api/v1')
console.log('Port vérifié',port)
