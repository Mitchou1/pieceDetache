import {build} from 'vite'
import {writeFileSync,mkdirSync} from 'node:fs'

const result=await build({
  build:{write:false,rolldownOptions:{output:{codeSplitting:false}}}
})
const script=result.output.filter(f=>f.type==='chunk')
if(script.length!==1||script[0].imports.length||script[0].dynamicImports.some(v=>v!==script[0].fileName)||script[0].code.includes('import('))throw Error('Des dépendances externes subsistent')
const css=result.output.filter(f=>f.fileName.endsWith('.css')).map(f=>f.source).join('\n')
const html=result.output.find(f=>f.fileName==='index.html').source
  .replace(/<link[^>]*href="(?:https:|\/assets\/)[^>]+>/g,'')
  .replace(/<script type="module"[^>]*><\/script>/,()=>'<style>'+css+'</style>\n<script type="module">'+script[0].code.replaceAll('</script','<\\/script')+'</script>')
if(!css||html.length<script[0].code.length)throw Error('Assemblage incomplet')
mkdirSync('dist',{recursive:true})
writeFileSync('dist/PartFlow-phase-3.html',html)
