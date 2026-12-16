import {entity,find,check,integer,user,now,type State,type Product,type StockMovement,type ProductStock,type StockAlert} from './model'
import {cost,sum} from './finance'

// Dix-millièmes de millime pour le coût moyen et les coûts figés des lignes.
export const scale=10000
export function value(q:number,average:number){
  const total=BigInt(integer(Math.abs(q)))*BigInt(integer(average))
  return Math.sign(q)*integer(Number((total+BigInt(scale/2))/BigInt(scale)))
}
export function productValue(s:State,site:string,id:string){
  return sum(s.sites.filter(w=>!site||site===w.id),w=>{
    const row=balance(s,w.id,id)
    return value(row.qty,row.average)
  })
}
export const available=(b:ProductStock)=>b.qty-b.reserved
export const status=(b:ProductStock)=>!available(b)?'Rupture':available(b)<=Math.max(b.min,b.safety)?'Critique':'Disponible'
export const balance=(s:State,site:string,product:string)=>{
  const row=s.stock[site+'/'+product]
  check(row&&row.company===s.company,'Produit ou dépôt inconnu')
  return row
}
export function atSite(s:State,site:string,product:string){
  if(site)return balance(s,site,product)
  const rows=s.sites.map(w=>balance(s,w.id,product))
  const qty=sum(rows,b=>b.qty)
  return {...rows[0],site,qty,reserved:sum(rows,b=>b.reserved),min:sum(rows,b=>b.min),safety:sum(rows,b=>b.safety),
    average:qty?Math.round(sum(rows,b=>b.average*b.qty)/qty):rows[0].average}
}
export function alerts(s:State,site:string):StockAlert[]{
  return s.products.filter(p=>p.active).map(p=>atSite(s,site,p.id)).filter(b=>status(b)!=='Disponible')
    .map(b=>({id:b.id,company:s.company,site,product:b.product,status:status(b),available:available(b)}))
}
export class StockService {
  constructor(private s:State,private op:string,private at=now()){}
  prepare(p:Product){
    find(this.s.products,p.id)
    for(const w of this.s.sites){
      const keys={site:w.id,product:p.id}
      this.s.stock[w.id+'/'+p.id]??={...entity(),...keys,qty:0,reserved:0,average:cost(p)*scale,version:0,
        min:this.s.settings.minimum,max:0,safety:0,order:1,location:{...entity(),...keys,zone:'',rack:'',shelf:'',bin:''}}
    }
  }
  configure(site:string,id:string,fields:Pick<ProductStock,'location'|'min'|'max'|'order'|'safety'>){
    const {location,min,max,order,safety}=fields
    ;[min,max,order,safety].forEach(n=>integer(n))
    check(!max||max>=min,'Maximum inférieur au minimum')
    const row=balance(this.s,site,id)
    const {zone,rack,shelf,bin}=location
    Object.assign(row,{min,max,order,safety,location:{...row.location,zone,rack,shelf,bin}})
  }
  move(site:string,product:string,type:StockMovement['type'],delta:number,reason:string,doc=this.op,unit?:number,origin?:string){
    const row=balance(this.s,site,product)
    integer(Math.abs(delta),1)
    check(reason.trim()&&doc,'Motif et document obligatoires')
    const incoming=['INITIAL_STOCK','PURCHASE_RECEIPT','CUSTOMER_RETURN','TRANSFER_IN','SALE_REVERSAL']
    check(type==='INVENTORY_ADJUSTMENT'||incoming.includes(type)===(delta>0),'Sens du mouvement interdit')
    if(type==='INITIAL_STOCK')check(!row.version,'Stock déjà ouvert')
    if(type==='PURCHASE_RECEIPT')check(unit!==undefined,'Coût de réception requis')
    check(available(row)+delta>=0,'Stock disponible insuffisant')
    const before=row.qty,after=integer(before+delta),price=integer(unit??row.average)
    if(delta>0){
      const weighted=BigInt(before)*BigInt(row.average)+BigInt(delta)*BigInt(price)
      row.average=Number((weighted+BigInt(Math.floor(after/2)))/BigInt(after))
    }
    if(type==='SUPPLIER_RETURN'&&origin&&after){
      const remaining=BigInt(before)*BigInt(row.average)+BigInt(delta)*BigInt(price)
      check(remaining>=0n,'Coût résiduel négatif. Vérifiez la réception d’origine.')
      row.average=Number((remaining+BigInt(Math.floor(after/2)))/BigInt(after))
    }
    value(after,row.average)
    row.qty=after
    row.version++
    this.s.moves.push({...entity(),site,product,type,delta,before,after,reason,doc,user,at:this.at,op:this.op,cost:price,origin})
  }
  returnPurchase(id:string,qty:number,reason:string){
    const m=find(this.s.moves,id)
    const returned=sum(this.s.moves.filter(r=>r.origin===id),r=>-r.delta)
    check(m.type==='PURCHASE_RECEIPT'&&integer(qty,1)<=m.delta-returned,'Retour supérieur à la réception restante')
    this.move(m.site,m.product,'SUPPLIER_RETURN',-qty,reason,m.doc,m.cost,id)
  }
  reserve(site:string,product:string,qty:number){
    const b=balance(this.s,site,product)
    check(integer(qty,1)<=available(b),'Stock disponible insuffisant')
    b.reserved+=qty
    this.s.reservations.push({...entity(),site,product,qty,at:this.at,released:false})
  }
  consume(id:string,qty:number){
    const r=find(this.s.reservations,id)
    check(!r.released&&integer(qty,1)<=r.qty,"Réservation insuffisante")
    balance(this.s,r.site,r.product).reserved-=qty
    r.qty-=qty
    r.released=r.qty===0
  }
  release(id:string){
    const r=find(this.s.reservations,id)
    check(!r.released,'Réservation déjà libérée')
    check(!this.s.commerce?.documents.some(d=>d.status!=='Annulé'&&d.lines.some(l=>l.reservation===id)),'Réservation liée à une commande')
    balance(this.s,r.site,r.product).reserved-=r.qty
    r.released=true
  }
}
