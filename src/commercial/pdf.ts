import {jsPDF} from 'jspdf'
import type {Branding} from './types'
export interface PrintData {title:string;subtitle:string;headers:string[];rows:string[][];totals?:string[];notes?:string}
const clean=(v:string)=>v.replace(/[\u202f\u00a0]/g,' ').replace(/[\x00-\x09\x0b-\x1f]/g,'')
export function buildPdf(company:string,b:Branding,data:PrintData){
  const doc=new jsPDF({unit:'mm',format:'a4',compress:true})
  const dark=b.template==='Industrial',minimal=b.template==='Minimal'
  const ink='#16191f',accent=b.color,white='#ffffff'
  const cols=data.headers.length,width=182/cols
  let y=0
  function text(v:string,x:number,top:number,size=9,bold=false,color=ink){
    doc.setFont('helvetica',bold?'bold':'normal').setFontSize(size).setTextColor(color).text(clean(v),x,top)
  }
  function header(){
    if(dark)doc.setFillColor(ink).rect(0,0,210,34,'F')
    doc.setFillColor(accent).rect(0,0,minimal?2:5,34,'F')
    if(b.logo)doc.addImage(b.logo,14,7,19,19)
    const x=b.logo?37:14
    text(company.slice(0,43),x,12,13,true,dark?white:ink)
    text((b.address+' · '+b.contact).slice(0,95),x,20,8,false,dark?white:ink)
    text('MF '+(b.tax||'—'),x,27,8,false,dark?white:ink)
    text(data.title.slice(0,62),14,45,15,true)
    text(data.subtitle.slice(0,110),14,52,9)
    y=58
    if(!minimal)doc.setFillColor(dark?accent:'#e9eef4').rect(14,y,182,9,'F')
    data.headers.forEach((v,i)=>text(v,15+i*width,y+6,8,true))
    y+=11
  }
  const next=()=>{doc.addPage();header()}
  header()
  for(const [index,row] of data.rows.entries()){
    doc.setFont('helvetica','normal').setFontSize(8)
    const cells=row.map(v=>doc.splitTextToSize(clean(v),width-3) as string[])
    const count=Math.max(...cells.map(c=>c.length),1)
    for(let j=0;j<count;){
      if(y+9>262)next()
      const n=Math.min(count-j,Math.max(1,Math.floor((262-y-4)/4)))
      if(index%2===0&&!minimal)doc.setFillColor('#f5f6f8').rect(14,y,182,4+n*4,'F')
      cells.forEach((cell,i)=>cell.slice(j,j+n).forEach((v,k)=>text(v,15+i*width,y+5+k*4,8)))
      j+=n;y+=4+n*4
    }
  }
  y+=5
  for(const note of [...(data.totals||[]),data.notes||'']){
    doc.setFontSize(10)
    for(const line of doc.splitTextToSize(clean(note),165)){
      if(y>263)next()
      text(line,15,y,10,true)
      y+=6
    }
  }
  const pages=doc.getNumberOfPages()
  for(let i=1;i<=pages;i++){
    doc.setPage(i)
    doc.setDrawColor(accent).line(14,273,196,273)
    text(b.footer.slice(0,98),14,280,8)
    text('DÉMONSTRATION LOCALE · DOCUMENT NON FISCAL',14,287,8,true)
    text(i+' / '+pages,177,287,8)
  }
  return doc
}
