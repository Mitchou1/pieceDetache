import {entity,check,day,find,integer,now,type State,type Product} from '../domain/model'
import {discount,gross,net,sum,cost,ratio} from '../domain/finance'
import {StockService,balance,scale} from '../domain/stock'
import {base,book,checkPartner,validateCredit,party} from './parties'
import {entry,plusDays,PaymentAllocationService} from './ledger'
import {purchase,type Document,type Kind,type CommercialDocumentLine as Line} from './types'
import {tariff} from './pricing'

export const flow:Record<Kind,Kind[]>={DV:['CC','FA'],CC:['BL'],BL:['FA'],FA:['AV'],AV:[],BC:['BR'],BR:['FF'],FF:['AF'],AF:[]}
export const validated=(d:Document)=>!['Annulé','Brouillon'].includes(d.status)
export const documents=(s:State)=>book(s).documents
export function createDocument(s:State,kind:Kind,site:string,id:string):Document{
  const partner=checkPartner(s,id,purchase(kind)),t=partner.terms
  find(s.sites,site)
  return {...base(site),kind,party:id,number:'',status:'Brouillon',notes:'',terms:book(s).branding.terms,
    due:plusDays(day(),t?.days??0),reserve:true,immediate:true,lines:[],net:0,total:0,pos:'',events:[],
    partyName:t?.legal||partner.name,address:[t?.street,t?.city,t?.zip].filter(Boolean).join(' '),tax:t?.tax||''}
}
export function calculate(l:Line){
  integer(l.qty,1);integer(l.unit);integer(l.fees);integer(l.damaged)
  check(l.vat>=0&&l.vat<=100,'TVA invalide')
  const ht=discount(l.qty*l.unit,l.discount)+l.fees
  return {...l,net:ht,total:gross(ht,l.vat)}
}
export function line(s:State,d:Document,p:Product,qty=1,unit?:number):Line{
  const offer=p.offers.find(o=>o.supplier===d.party)
  const buy=purchase(d.kind)
  return calculate({...entity(),product:p.id,ref:p.ref,name:p.name,qty,unit:unit??(buy?offer?.price??cost(p):net(tariff(s,p,d.party,qty).price,p.vat)),
    discount:0,vat:p.vat,fees:0,damaged:0,net:0,total:0,source:'',sourceLine:'',reservation:'',movement:'',cost:0})
}
export function summarize(d:Document):Document{
  const lines=d.lines.map(calculate)
  return {...d,lines,net:integer(sum(lines,l=>l.net)),total:integer(sum(lines,l=>l.total))}
}
export function remaining(s:State,d:Document,l:Line){
  const used=documents(s).filter(validated).flatMap(x=>x.lines).filter(x=>x.source===d.id&&x.sourceLine===l.id)
  return l.qty-sum(used,x=>x.qty)
}
export function convert(s:State,parents:Document[],to:Kind){
  const p=parents[0]
  check(p&&parents.every(d=>d.kind===p.kind&&d.site===p.site&&d.party===p.party&&validated(d)&&(!d.pos||to==='AV')&&flow[d.kind].includes(to)),'Documents incompatibles')
  check(parents.length===1||p.kind==='BL','Seuls les BL peuvent être regroupés')
  const draft=createDocument(s,to,p.site,p.party)
  for(const d of parents)for(const l of d.lines){
    const qty=remaining(s,d,l)
    if(qty>0)draft.lines.push({...l,...entity(),qty,fees:ratio(l.fees,qty,l.qty),damaged:0,source:d.id,sourceLine:l.id,reservation:''})
  }
  check(draft.lines.length,'Aucune quantité restante')
  draft.immediate=p.kind==='DV'
  return summarize(draft)
}
function validateSources(s:State,d:Document){
  check(d.lines.length&&new Set(d.lines.map(l=>l.id)).size===d.lines.length,'Lignes absentes ou dupliquées')
  const linked=d.lines.some(l=>l.source)
  check(linked||!['AV','AF'].includes(d.kind),'Une facture d’origine est obligatoire')
  for(const l of d.lines){
    const p=find(s.products,l.product)
    check(l.company===s.company&&(p.active||linked),'Produit inactif ou entreprise invalide')
    if(!linked)continue
    const src=find(documents(s),l.source),orig=find(src.lines,l.sourceLine)
    check(validated(src)&&(!src.pos||d.kind==='AV')&&flow[src.kind].includes(d.kind)&&src.party===d.party&&src.site===d.site&&orig.product===l.product,'Origine incompatible')
    const qty=sum(d.lines.filter(x=>x.sourceLine===orig.id),x=>x.qty)
    check(qty<=remaining(s,src,orig),'Quantité supérieure au reliquat')
    if(['AV','AF'].includes(d.kind)){
      check(d.lines.filter(x=>x.sourceLine===orig.id).length===1,'Ligne d’avoir dupliquée')
      const left=remaining(s,src,orig)
      l.total=ratio(orig.total,left,orig.qty)-ratio(orig.total,left-l.qty,orig.qty)
      l.net=ratio(orig.net,left,orig.qty)-ratio(orig.net,left-l.qty,orig.qty)
    }
    if(['AV','AF'].includes(d.kind))check(l.unit===orig.unit&&l.vat===orig.vat&&l.discount===orig.discount&&l.fees===ratio(orig.fees,l.qty,orig.qty),'Avoir incompatible avec la facture')
  }
}
export function saveDocument(s:State,op:string,input:Document,validate=false){
  const b=book(s)
  const d=summarize(structuredClone(input))
  const previous=b.documents.find(x=>x.id===d.id)
  check(!previous||previous.status==='Brouillon','Document déjà validé')
  check(d.company===s.company&&!d.pos&&d.status==='Brouillon','Document non modifiable')
  find(s.sites,d.site);checkPartner(s,d.party,purchase(d.kind))
  check(d.due&&Number.isFinite(Date.parse(d.due)),'Échéance invalide')
  validateSources(s,d)
  d.total=sum(d.lines,l=>l.total);d.net=sum(d.lines,l=>l.net)
  d.number=previous?.number||d.kind+'-'+String(b.documents.filter(x=>x.kind===d.kind).length+1).padStart(6,'0')
  d.events.push(now()+' · '+(validate?'Validation':'Brouillon'))
  if(validate){
    check(d.total>0,'Total positif requis')
    d.status='Validé'
    postLines(s,op,d)
    postAccount(s,d)
  }
  if(previous)Object.assign(previous,d)
  else b.documents.push(d)
  if(validate)for(const id of new Set(d.lines.map(l=>l.source).filter(Boolean))){
    const src=find(b.documents,id)
    src.events.push(now()+' · '+d.number)
    if(['CC','BC'].includes(src.kind))src.status=src.lines.every(l=>remaining(s,src,l)===0)?'Livré':'Partiellement livré'
  }
  return d
}
function postLines(s:State,op:string,d:Document){
  const stock=new StockService(s,op,d.date)
  for(const l of d.lines){
    const origin=l.source?find(documents(s),l.source):null
    const old=origin?find(origin.lines,l.sourceLine):null
    const row=balance(s,d.site,l.product)
    l.cost=old?.cost??row.average
    if(d.kind==='CC'&&d.reserve){
      stock.reserve(d.site,l.product,l.qty)
      l.reservation=s.reservations.at(-1)!.id
    }
    if(d.kind==='BL'||d.kind==='FA'&&origin?.kind!=='BL'&&d.immediate){
      if(old?.reservation)stock.consume(old.reservation,l.qty)
      l.cost=row.average
      stock.move(d.site,l.product,'SALE',-l.qty,'Remise de marchandise',d.number)
      l.movement=s.moves.at(-1)!.id
    }
    if(d.kind==='BR'){
      l.cost=ratio(l.net,scale,l.qty)
      stock.move(d.site,l.product,'PURCHASE_RECEIPT',l.qty,'Réception contrôlée',d.number,l.cost)
      l.movement=s.moves.at(-1)!.id
      if(l.damaged)d.events.push(now()+' · '+l.ref+' · '+l.damaged+' refusées, hors stock')
      const p=find(s.products,l.product)
      const offer=p.offers.find(o=>o.supplier===d.party)
      const update={price:Math.round((l.net-l.fees)/l.qty),fees:Math.round(l.fees/l.qty),at:d.date}
      if(offer)Object.assign(offer,update)
      else p.offers.push({...entity(),...update,supplier:d.party,ref:'',delay:0,minimum:1,preferred:false})
    }
    if(d.kind==='FF'&&old&&ratio(l.net,scale,l.qty)!==old.cost)d.events.push(now()+' · Écart de coût '+l.ref+' à rapprocher')
  }
}
function postAccount(s:State,d:Document){
  const supplier=purchase(d.kind)
  if(['FA','FF'].includes(d.kind)){
    const credits=book(s).entries.filter(e=>e.credit&&!e.cancelled&&e.party===d.party&&e.remaining&&!book(s).cheques.some(c=>c.entry===e.id&&c.status!=='Encaissé'))
    if(!supplier&&sum(credits,c=>c.remaining)<d.total)validateCredit(s,d.party,d.total)
    const debt=entry(s,d.site,d.party,supplier,'Facture',d.total,d.id,d.number,d.due,d.date)
    for(const c of credits){
      if(!debt.remaining)break
      new PaymentAllocationService(s).allocate(c.id,{[debt.id]:Math.min(debt.remaining,c.remaining)})
    }
  }
  if(['AV','AF'].includes(d.kind)){
    entry(s,d.site,d.party,supplier,'Avoir',d.total,d.id,d.number,d.due,d.date)
  }
}
export function cancelDocument(s:State,op:string,id:string){
  const d=find(documents(s),id)
  check(d.status==='Brouillon'||['CC','BC','DV'].includes(d.kind)&&d.status==='Validé'&&!documents(s).some(v=>validated(v)&&v.lines.some(l=>l.source===id)),'Annulation impossible. Utilisez un retour ou un avoir.')
  d.status='Annulé'
  for(const l of d.lines)if(l.reservation)new StockService(s,op).release(l.reservation)
  d.events.push(now()+' · Annulation')
}
export function invoicePOS(s:State,saleId:string,partyId:string){
  const v=find(s.sales,saleId),b=book(s)
  check(!v.voided&&!v.lines.some(l=>l.returned)&&!b.documents.some(d=>d.pos===saleId),'Ticket annulé, retourné ou déjà facturé')
  check(!v.customer||v.customer===partyId,'Client incompatible avec le ticket')
  const d=createDocument(s,'FA',v.site,partyId)
  d.pos=v.id;d.status='Validé';d.immediate=false
  d.number='FA-'+String(b.documents.filter(x=>x.kind==='FA').length+1).padStart(6,'0')
  d.lines=v.lines.map(l=>({...line(s,d,find(s.products,l.product),l.qty,net(l.price,l.vat)),name:l.name,ref:l.ref,vat:l.vat,
    discount:100-(100-l.discount)*(100-v.discount)/100,total:l.total,net:l.net,cost:l.cost,source:v.id,sourceLine:l.id}))
  d.net=sum(v.lines,l=>l.net);d.total=v.total;d.events=[now()+' · Ticket '+v.number]
  d.notes='Vente déjà comptabilisée · '+v.number
  if(!v.customer)v.customer=partyId
  b.documents.push(d)
  return d
}
