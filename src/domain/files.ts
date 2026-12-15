import {zipSync,unzipSync,strToU8,strFromU8} from 'fflate'
import {check,find,type State,type Product} from './model'
import {blank,normalize,saveProduct} from './catalog'
import {StockService} from './stock'

export function csv(text:string){
  const rows:string[][]=[]
  let row:string[]=[],v='',quoted=false
  const sep=text.split(/\r?\n/)[0].includes(';')?';':','
  text=text.replace(/^\uFEFF/,'')+'\n'
  for(let i=0;i<text.length;i++){
    const c=text[i]
    if(c==='"'){
      if(quoted&&text[i+1]==='"'){v+='"';i++}
      else quoted=!quoted
    }else if(!quoted&&(c===sep||c==='\n')){
      row.push(v.trim());v=''
      if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}
    }else v+=c
  }
  check(!quoted,'Guillemets non fermés')
  return rows
}
const escape=(v:string)=>v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
export function workbook(rows:string[][]){
  const ns='http://schemas.openxmlformats.org/'
  const rel=(type:string,target:string)=>strToU8('<Relationships xmlns="'+ns+'package/2006/relationships"><Relationship Id="rId1" Type="'+ns+'officeDocument/2006/relationships/'+type+'" Target="'+target+'"/></Relationships>')
  const sheet=rows.map(r=>'<row>'+r.map(v=>'<c t="inlineStr"><is><t>'+escape(v)+'</t></is></c>').join('')+'</row>').join('')
  return zipSync({
    '[Content_Types].xml':strToU8('<Types xmlns="'+ns+'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>'),
    '_rels/.rels':rel('officeDocument','xl/workbook.xml'),
    'xl/workbook.xml':strToU8('<workbook xmlns="'+ns+'spreadsheetml/2006/main" xmlns:r="'+ns+'officeDocument/2006/relationships"><sheets><sheet name="PartFlow" sheetId="1" r:id="rId1"/></sheets></workbook>'),
    'xl/_rels/workbook.xml.rels':rel('worksheet','worksheets/sheet1.xml'),
    'xl/worksheets/sheet1.xml':strToU8('<worksheet xmlns="'+ns+'spreadsheetml/2006/main"><sheetData>'+sheet+'</sheetData></worksheet>')
  })
}
export function xlsx(bytes:Uint8Array){
  let size=0
  const files=unzipSync(bytes,{filter:f=>{
    if(!/^xl\/(sharedStrings|worksheets\/sheet1)\.xml$/.test(f.name))return false
    size+=f.originalSize
    check(size<15000000,'Classeur trop volumineux')
    return true
  }})
  function xml(name:string){
    const text=strFromU8(files['xl/'+name+'.xml'])
    check(!text.includes('<!DOCTYPE'),'Document XML interdit')
    const doc=new DOMParser().parseFromString(text,'application/xml')
    check(!doc.querySelector('parsererror'),'Classeur illisible')
    return doc
  }
  const strings=files['xl/sharedStrings.xml']?Array.from(xml('sharedStrings').querySelectorAll('si'),n=>n.textContent||''):[]
  return Array.from(xml('worksheets/sheet1').querySelectorAll('row'),row=>{
    const values:string[]=[]
    for(const cell of row.querySelectorAll('c')){
      const col=cell.getAttribute('r')?.match(/^[A-Z]+/)?.[0]
      const i=col?[...col].reduce((n,c)=>n*26+c.charCodeAt(0)-64,0)-1:values.length
      check(i<256&&!cell.querySelector('f'),'Formules ou colonnes hors limites')
      const v=cell.querySelector('v')?.textContent??cell.textContent??''
      values[i]=cell.getAttribute('t')==='s'?strings[+v]:v
    }
    return Array.from(values,v=>v||'')
  }).filter(r=>r.some(Boolean))
}
export function download(rows:string[][],name:string,excel=false){
  const data=excel?new Uint8Array(workbook(rows)):'\uFEFF'+rows.map(row=>row.map(v=>'"'+v.replace(/^[=+@-]/,"'$&").replaceAll('"','""')+'"').join(';')).join('\r\n')
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([data]))
  link.download=name+(excel?'.xlsx':'.csv')
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),5000)
}
export const headers=['Référence','Désignation','Code-barres','Achat HT','Vente TTC','TVA','Stock initial','Marque','Catégorie','Fabricant','Alias']
export function importRows(s:State,op:string,site:string,rows:string[][],mapping:number[],update:boolean,addNew=true){
  find(s.sites,site)
  const rejected:string[][]=[]
  let added=0,updated=0,ignored=0
  const engine=new StockService(s,op)
  for(const row of rows){
    try{
      const [ref,name,barcode,buy,sale,vat,qty,brand,category,manufacturer,aliases]=mapping.map(i=>row[i]?.trim()||'')
      const old=s.products.find(p=>normalize(p.ref)===normalize(ref))
      if(old&&!update||!old&&!addNew){ignored++;continue}
      const p:Product=structuredClone(old||blank(s))
      p.ref=ref
      const decimal=(v:string)=>{
        check(!v||/^\d+([.,]\d{1,3})?$/.test(v),'Nombre invalide')
        return Number(v.replace(',','.'))
      }
      if(name)p.name=name
      if(barcode)p.barcode=barcode
      if(buy)p.gross=Math.round(decimal(buy)*1000)
      if(sale)p.price=Math.round(decimal(sale)*1000)
      if(vat)p.vat=decimal(vat)
      if(brand)p.brand=s.brands.find(b=>normalize(b.name)===normalize(brand))?.id||''
      if(category){p.category=s.categories.find(c=>normalize(c.name)===normalize(category))?.id||'';p.sub=''}
      if(manufacturer)p.manufacturer=manufacturer
      if(aliases)p.aliases=aliases
      const opening=decimal(qty)
      check(Number.isSafeInteger(opening)&&opening>=0&&opening<=1000000,'Stock initial invalide')
      check(!old||!qty,'Stock existant protégé. Désassociez la colonne stock.')
      check(opening*p.gross<Number.MAX_SAFE_INTEGER,'Valorisation trop élevée')
      saveProduct(s,p)
      engine.prepare(p)
      if(opening)engine.move(site,p.id,'INITIAL_STOCK',opening,'Ouverture par import',op)
      if(old)updated++;else added++
    }catch(e){rejected.push([...row,(e as Error).message])}
  }
  return {added,updated,ignored,rejected}
}
