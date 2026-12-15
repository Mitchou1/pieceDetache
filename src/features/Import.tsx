import {useState} from 'react'
import {SlideOverPanel,WarehouseSelector} from '../components'
import {useStore} from '../workspace'
import {csv,download,headers,importRows,xlsx} from '../domain/files'
import {label,uid,type Product,check} from '../domain/model'
import {balance} from '../domain/stock'
import {normalize} from '../domain/catalog'

export function ExportMenu({rows,site}:{rows:Product[];site:string}){
  const {s}=useStore()
  function save(excel:boolean){
    download([headers,...rows.map(p=>[p.ref,p.name,p.barcode,String(p.gross/1000),String(p.price/1000),String(p.vat),
      site?String(balance(s,site,p.id).qty):'',label(s.brands,p.brand),label(s.categories,p.category),p.manufacturer,p.aliases])],'catalogue',excel)
  }
  return <><button className="secondary" onClick={()=>save(false)}>Exporter CSV</button><button className="secondary" onClick={()=>save(true)}>XLSX</button></>
}
export function ImportWizard({close}:{close:()=>void}){
  const {s,site,run,error,busy}=useStore()
  const [w,pick]=useState(site||s.sites[0].id)
  const [rows,load]=useState<string[][]>([]),[mapping,map]=useState<number[]>([]),[step,next]=useState(0)
  const [update,mode]=useState(false),[addNew,allow]=useState(true),[report,result]=useState<ReturnType<typeof importRows>>()
  const stages=['Fichier','Aperçu','Association','Validation','Doublons','Confirmation','Rapport']
  async function parse(f:File){
    try{
      check(f.size<=5000000,'Maximum 5 Mo')
      const data=/\.xlsx$/i.test(f.name)?xlsx(new Uint8Array(await f.arrayBuffer())):csv(await f.text())
      check(data.length>1&&data.length<=2001,'Fichier vide ou supérieur à 2 000 lignes')
      load(data);map(headers.map(h=>data[0].findIndex(c=>normalize(c)===normalize(h))));next(1)
    }catch(e){error((e as Error).message)}
  }
  async function advance(){
    if(step===2||step===4)result(importRows(structuredClone(s),uid(),w,rows.slice(1),mapping,update,addNew))
    if(step===5&&!await run('Import terminé',(d,op)=>{result(importRows(d,op,w,rows.slice(1),mapping,update,addNew))}))return
    next(step+1)
  }
  return <SlideOverPanel title={'Import · '+(step+1)+'/7 · '+stages[step]} close={close}>
    {step===0&&<><input type="file" accept=".csv,.xlsx" onChange={e=>{if(e.target.files?.[0])void parse(e.target.files[0])}}/>
      <button className="secondary" onClick={()=>download([headers,['001','Pièce démo','000012','20,000','35,000','19','10','','','','']],'modele',true)}>Télécharger le modèle Excel</button></>}
    {step===1&&<div className="overflow-auto"><table><tbody>{rows.slice(0,6).map((r,i)=><tr key={i}>{r.map((v,j)=><td key={j}>{v}</td>)}</tr>)}</tbody></table></div>}
    {step===2&&<><WarehouseSelector value={w} set={pick}/><p>Seules les colonnes associées et renseignées seront modifiées.</p>
      {headers.map((h,i)=><label className="row" key={h}>{h}<select className="field" value={mapping[i]} onChange={e=>map(mapping.map((v,j)=>i===j?+e.target.value:v))}>
        <option value="-1">Ignorer</option>{rows[0].map((c,j)=><option key={j} value={j}>{c}</option>)}</select></label>)}</>}
    {step===4&&<><label><input type="checkbox" checked={addNew} onChange={e=>allow(e.target.checked)}/> Créer les nouvelles références</label><label><input type="checkbox" checked={update} onChange={e=>mode(e.target.checked)}/> Mettre à jour les références existantes au lieu de les ignorer. Désassocier le stock pour les mises à jour.</label></>}
    {report&&[3,5,6].includes(step)&&<div className="card p-4 space-y-3">
      <p>{report.added} créations · {report.updated} mises à jour · {report.ignored} ignorées · {report.rejected.length} rejets</p>
      {report.rejected.slice(0,5).map((r,i)=><p key={i}>{r[0]} · {r.at(-1)}</p>)}
      {!!report.rejected.length&&<button className="link" onClick={()=>download([[...rows[0],'Erreur'],...report.rejected],'rejets')}>Télécharger les rejets</button>}
    </div>}
    <div className="tools">{step>0&&step<6&&<><button className="secondary" onClick={()=>next(step-1)}>Retour</button>
      <button className="primary" disabled={busy||step===4&&!addNew&&!update||step===2&&mapping[0]<0} onClick={advance}>{step===5?'Importer les lignes valides':'Suivant'}</button></>}</div>
  </SlideOverPanel>
}
