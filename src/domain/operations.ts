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
