import {readFileSync} from 'node:fs'
import {preview} from './indexeddb-export.mjs'
const report=preview(JSON.parse(readFileSync(process.argv[2],'utf8')))
console.log(JSON.stringify(report,null,2))
if(report.errors.length)process.exitCode=1
