import {check,entity,find,integer,now,user,reasons,type State,type LostDemand,type InventorySession,type StockTransfer} from './model'
import {StockService,balance,available} from './stock'
export function countSession(s:State,site:string,ids:string[],blind:boolean):InventorySession{
  check(ids.length&&new Set(ids).size===ids.length,'Sélection vide ou dupliquée')
  return {...entity(),site,blind,at:now(),closed:false,items:ids.map(product=>{
    const b=balance(s,site,product)
    return {...entity(),product,actual:null,expected:b.qty,cost:b.average,version:b.version,reason:''}
  })}
}
export function saveCount(s:State,op:string,draft:InventorySession,validate=false){
  const previous=s.inventories.find(i=>i.id===draft.id)
  check(!previous?.closed&&draft.items.length&&draft.company===s.company,'Inventaire clôturé ou vide')
  const stock=new StockService(s,op)
  for(const i of draft.items){
    if(i.actual!==null)integer(i.actual)
    if(!validate)continue
    check(i.actual!==null,'Produit non compté')
    const b=balance(s,draft.site,i.product)
    check(b.version===i.version&&b.qty===i.expected,'Mouvement pendant le comptage. Recommencez le relevé.')
    if(i.actual!==i.expected)stock.move(draft.site,i.product,'INVENTORY_ADJUSTMENT',i.actual-i.expected,i.reason,draft.id)
  }
  s.inventories=s.inventories.filter(i=>i.id!==draft.id).concat({...structuredClone(draft),closed:validate})
}
export function transfer(s:State,site:string,to:string,lines:Record<string,number>){
  check(find(s.sites,site)!==find(s.sites,to),'Dépôts identiques')
  const items=Object.entries(lines).map(([product,qty])=>{
    check(integer(qty,1)<=available(balance(s,site,product)),'Stock insuffisant')
    return {...entity(),product,qty,cost:0,received:0}
  })
  check(items.length,'Ajoutez un produit')
  const row:StockTransfer={...entity(),site,to,items,status:'Brouillon',notes:[]}
  s.transfers.push(row)
  return row
}
export function dispatch(s:State,op:string,id:string,action:'Prêt'|'Annulé'|'Expédier'){
  const t=find(s.transfers,id)
  check(['Brouillon','Prêt'].includes(t.status),'Transfert déjà expédié')
  if(action!=='Expédier'){t.status=action;return}
  check(t.status==='Prêt','Préparation requise')
  const stock=new StockService(s,op)
  for(const i of t.items){
    i.cost=balance(s,t.site,i.product).average
    stock.move(t.site,i.product,'TRANSFER_OUT',-i.qty,'Expédition',id)
  }
  t.status='En transit'
}
export function receive(s:State,op:string,id:string,quantities:Record<string,number>,note=''){
  const t=find(s.transfers,id)
  check(['En transit','Partiel'].includes(t.status),'Réception interdite')
  const stock=new StockService(s,op)
  let received=0
  for(const i of t.items){
    const qty=integer(quantities[i.product]??0)
    check(qty<=i.qty-i.received,'Quantité supérieure au reliquat')
    if(qty)stock.move(t.to,i.product,'TRANSFER_IN',qty,'Réception '+note,id,i.cost)
    received+=qty
    i.received+=qty
  }
  check(received||note.trim(),'Aucune réception')
  if(note.trim())t.notes.push(now()+' '+note)
  if(received)t.status=t.items.every(i=>i.received===i.qty)?'Reçu':'Partiel'
}
export function demand(s:State,input:Omit<LostDemand,'id'|'company'|'user'|'at'|'follow'>,at=now()){
  find(s.sites,input.site)
  if(input.product)find(s.products,input.product)
  check(input.name.trim()&&reasons.includes(input.reason)&&integer(input.qty,1),'Demande incomplète')
  s.demands.push({...input,...entity(),at,user,follow:[]})
}
export const relevant=(d:LostDemand)=>d.result==='Ouverte'&&d.reason===reasons[0]&&!!d.product

// À utiliser uniquement lorsque le reliquat est physiquement revenu à la source.
export function returnTransit(s:State,op:string,id:string,reason:string){
  const t=find(s.transfers,id)
  check(['En transit','Partiel'].includes(t.status)&&reason.trim(),'Transfert clos ou motif manquant')
  const stock=new StockService(s,op)
  for(const item of t.items){
    const left=item.qty-item.received
    if(left)stock.move(t.site,item.product,'TRANSFER_IN',left,'Retour du reliquat · '+reason,id,item.cost)
  }
  t.notes.push(now()+' · Reliquat revenu à la source · '+reason)
  t.status=t.items.some(i=>i.received)?'Reçu':'Annulé'
}
