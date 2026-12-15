export function printSheet(title:string,lines:string[][],format='A4'){
  const frame=document.createElement('iframe')
  frame.style.cssText='position:fixed;width:1px;height:1px;bottom:0;border:0'
  document.body.append(frame)
  const win=frame.contentWindow!,doc=win.document
  const style=doc.createElement('style')
  style.textContent='@page{margin:4mm;size:'+(format==='80 mm'?'80mm 297mm':'A4')+'}body{font:12px monospace;margin:0;overflow-wrap:anywhere}h2{font-size:15px}section{break-inside:avoid;border-bottom:1px dashed;padding:6px 0}'+(format==='Étiquettes'?'section{display:inline-block;width:44%;border:1px dashed;margin:4px;padding:8px}':'')
  doc.head.append(style)
  const heading=doc.createElement('h2')
  heading.textContent=title
  doc.body.append(heading)
  for(const row of lines){
    const block=doc.createElement('section')
    for(const text of row){
      const item=doc.createElement('div')
      item.textContent=text
      block.append(item)
    }
    doc.body.append(block)
  }
  win.onafterprint=()=>frame.remove()
  win.focus();win.print()
}
