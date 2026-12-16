import {readFileSync} from 'node:fs'
import {parseEnv} from 'node:util'
import {pathToFileURL} from 'node:url'

const local = parseEnv(readFileSync(new URL('../.env', import.meta.url),'utf8'))
const port = process.env.PARTFLOW_API_PORT || local.PARTFLOW_API_PORT || '8081'
if (!/^[1-9]\d{0,4}$/.test(port) || Number(port)>65535 || port==='8080') {
  throw Error('PARTFLOW_API_PORT invalide ou réservé à Jenkins')
}
export const base = 'http://127.0.0.1:'+port+'/api/v1'
export const tokenFor = key => local[key+'_TOKEN']
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) console.log(base)
