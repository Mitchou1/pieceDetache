import type {Commerce,Terms,SupplierOffer} from '../commercial/types'
export const uid=()=>crypto.randomUUID() as string
export const tenant='demo-tn'
export const entity=()=>({id:uid(),company:tenant})
export const now=()=>new Date().toISOString()
const calendar=new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Tunis'})
export const day=(iso=now())=>calendar.format(new Date(iso))
export const stamp=(iso:string)=>new Date(iso).toLocaleString('fr-FR',{timeZone:'Africa/Tunis'})
export const user='Équipe démo'
export interface Entity {id:string;company:string}
export interface Named extends Entity {name:string}
export interface ProductCategory extends Named {parent:string;attributes:string[]}
export type ProductBrand=Named
export type Warehouse=Named
export interface Supplier extends Named {terms?:Terms}
export interface Customer extends Named {balance:number;terms?:Terms}
export interface ProductReference extends Entity {value:string;kind:'OEM'|'équivalence'}
export interface ProductImage extends Entity {url:string}
export interface ProductCompatibility extends Entity {
  make:string;model:string;generation:string;engine:string;start:string;end:string;code:string;notes:string;source:string
}
export interface Offer extends Entity {supplier:string;ref:string;price:number;delay:number;minimum:number;preferred:boolean}
export interface Product extends Named {
  ref:string;barcode:string;manufacturer:string;references:ProductReference[];brand:string;category:string;sub:string
  aliases:string;description:string;unit:string;active:boolean;image?:ProductImage;attributes:Record<string,string>
  gross:number;discount:number;fees:number;vat:number;price:number;pro:number;floor:number
  vehicles:ProductCompatibility[];offers:SupplierOffer[]
}
interface Located extends Entity {site:string;product:string}
export interface WarehouseLocation extends Located {zone:string;rack:string;shelf:string;bin:string}
export interface ProductStock extends Located {
  location:WarehouseLocation;qty:number;reserved:number;min:number;max:number;safety:number;order:number
  average:number;version:number
}
export const types=['INITIAL_STOCK','PURCHASE_RECEIPT','SALE','CUSTOMER_RETURN','SUPPLIER_RETURN','TRANSFER_OUT','TRANSFER_IN','INVENTORY_ADJUSTMENT','DAMAGE','LOSS','SALE_REVERSAL'] as const
export interface StockMovement extends Located {
  type:typeof types[number];before:number;delta:number;after:number;cost:number;user:string;at:string;reason:string;doc:string;op:string;origin?:string
}
export interface StockReservation extends Located {qty:number;released:boolean;at:string}
export interface ProductPriceHistory extends Entity {product:string;price:number;cost:number;at:string}
export interface StockTransferItem extends Entity {product:string;qty:number;received:number;cost:number}
export interface StockTransfer extends Entity {
  site:string;to:string;items:StockTransferItem[];status:'Brouillon'|'Prêt'|'En transit'|'Partiel'|'Reçu'|'Annulé';notes:string[]
}
export interface InventoryItem extends Entity {product:string;expected:number;actual:number|null;version:number;cost:number;reason:string}
export interface InventorySession extends Entity {site:string;blind:boolean;items:InventoryItem[];closed:boolean;at:string}
export interface Line extends Entity {priceOrigin?:string;product:string;qty:number;price:number;discount:number}
export interface Cart extends Entity {site:string;customer:string;lines:Line[];discount:number}
export interface SaleItem extends Line {cost:number;name:string;ref:string;vat:number;net:number;total:number;returned:number}
export const methods=['Espèces','Carte bancaire','Chèque','Virement bancaire','Crédit client'] as const
export interface Payment extends Entity {bank?:string;reference?:string;method:typeof methods[number];amount:number}
export interface Sale extends Cart {
  lines:SaleItem[];at:string;user:string;number:string;payments:Payment[];change:number;total:number;due:number;voided:boolean
}
export const reasons=['Rupture de stock','Référence absente du catalogue','Prix trop élevé','Compatibilité incertaine','Délai fournisseur','Autre']
export interface LostDemand extends Located {
  name:string;qty:number;vehicle:string;reason:string;alternative:string;at:string;user:string;result:string;follow:string[]
}
export interface StockAlert extends Located {status:string;available:number}
export interface AuditLog extends Entity {at:string;user:string;action:string}
export interface State {
  commerce?:Commerce
  company:string;revision:string;sites:Warehouse[];products:Product[];categories:ProductCategory[];brands:ProductBrand[]
  customers:Customer[];suppliers:Supplier[];stock:Record<string,ProductStock>;moves:StockMovement[]
  reservations:StockReservation[];prices:ProductPriceHistory[];transfers:StockTransfer[]
  inventories:InventorySession[];sales:Sale[];held:Cart[];demands:LostDemand[];audit:AuditLog[]
  settings:{company:string;vat:number;minimum:number;aliases:Record<string,string>}
}
export const find=<T extends Entity>(rows:T[],id:string)=>{
  const item=rows.find(r=>r.id===id&&r.company===tenant)
  if(!item)throw Error('Référence inconnue ou hors entreprise')
  return item
}
export const label=(rows:Named[],id:string)=>rows.find(r=>r.id===id)?.name||'—'
export function check(ok:unknown,message:string):asserts ok {if(!ok)throw Error(message)}
export function integer(n:number,min=0){
  check(Number.isSafeInteger(n)&&n>=min,'Quantité ou montant invalide')
  return n
}
