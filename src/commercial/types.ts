import type {Entity,Named,Offer,Payment} from '../domain/model'
export interface CustomerAddress {street:string;city:string;region:string;zip:string}
export interface CustomerContact {phone:string;secondary:string;email:string;contact:string}
export interface CustomerVehicle extends Entity {make:string;model:string;year:string;motor:string;parts:string;notes:string}
export const clientTypes=['Client comptoir','Particulier','Garage','Société','Revendeur','Grossiste','Administration']
export const tariffs=['Public','Comptoir','Garage','Revendeur','Grossiste','Personnalisé']
export interface Terms extends CustomerAddress,CustomerContact {
  code:string;legal:string;type:string;tax:string;registry:string;notes:string;active:boolean;created:string
  tariff:string;discount:number;maxDiscount:number;limit:number;credit:boolean;days:number;preferred:string
  lead:number;vehicles:CustomerVehicle[];initial:number
}
export type SupplierOffer=Offer & {fees?:number;available?:number;at?:string}
export interface CustomerPriceList extends Entity {
  tariff:string;customer:string;category:string;brand:string;product:string;qty:number
  start:string;end:string;price:number;discount:number
}
export const titles={
  DV:'Devis',CC:'Commande client',BL:'Bon de livraison',FA:'Facture',AV:'Avoir',
  BC:'Commande fournisseur',BR:'Bon de réception',FF:'Facture fournisseur',AF:'Avoir fournisseur'
}
export type Kind=keyof typeof titles
export const purchase=(k:Kind)=>['BC','BR','FF','AF'].includes(k)
export interface DocumentLink {source:string;sourceLine:string}
export interface CommercialDocumentLine extends Entity,DocumentLink {
  product:string;ref:string;name:string;qty:number;unit:number;discount:number;vat:number
  net:number;total:number;cost:number;fees:number;damaged:number;reservation:string;movement:string
}
export interface Document<K extends Kind=Kind> extends Entity {
  kind:K;number:string;party:string;site:string;user:string;date:string;due:string;notes:string;terms:string
  status:'Brouillon'|'Validé'|'Partiellement livré'|'Livré'|'Annulé'
  lines:CommercialDocumentLine[];reserve:boolean;immediate:boolean;pos:string;net:number;total:number
  events:string[];partyName:string;address:string;tax:string
}
export type Quote=Document<'DV'>
export type CustomerOrder=Document<'CC'>
export type DeliveryNote=Document<'BL'>
export type Invoice=Document<'FA'>
export type CreditNote=Document<'AV'>
export type PurchaseOrder=Document<'BC'>
export type GoodsReceipt=Document<'BR'>
export type SupplierInvoice=Document<'FF'>
export type SupplierCreditNote=Document<'AF'>
export interface DueDate {due:string}
export interface OutstandingBalance extends DueDate {amount:number;remaining:number}
export interface RecordBase extends Entity {site:string;user:string;date:string}
export interface AccountEntry extends RecordBase,OutstandingBalance {
  party:string;supplier:boolean;type:'Solde initial'|'Facture'|'Règlement'|'Avoir'|'POS'|'Remboursement'
  credit:boolean;ref:string;source:string;payment?:Payment;cancelled:boolean;events:string[]
}
export interface PaymentAllocation extends RecordBase {credit:string;debt:string;amount:number;cancelled:boolean}
export interface CashRegister extends Named {site:string}
export interface CashSession extends RecordBase {
  register:string;opening:number;closed:string;counted:number;theoretical:number;reason:string;counts:Record<string,number>
}
export interface CashMovement extends RecordBase {session:string;amount:number;type:string;note:string;source:string}
export const chequeStates=['Enregistré','À présenter','Présenté','Encaissé','Rejeté','Annulé'] as const
export interface Cheque extends RecordBase {
  entry:string;cleared?:string;bank:string;ref:string;expected:string;notes:string;status:typeof chequeStates[number];events:string[]
}
export const destinations=['Disponible','Quarantaine','Endommagé','Retour fournisseur']
export const treatments=['Avoir','Réduction de dette','Remboursement','Échange']
export interface CustomerReturn extends RecordBase {
  document:string;line:string;qty:number;destination:string;treatment:string;reason:string;credit:string;events:string[]
}
export type SupplierReturn=CustomerReturn
export type ExpenseCategory=Named
export interface Expense extends RecordBase {
  category:string;amount:number;note:string;method:string;recurring:boolean;parent:string;attachment:string
}
export interface Branding {template:string;logo:string;color:string;address:string;contact:string;tax:string;footer:string;terms:string}
export interface Commerce {
  version:2;documents:Document[];rules:CustomerPriceList[];entries:AccountEntry[];allocations:PaymentAllocation[]
  registers:CashRegister[];sessions:CashSession[];cash:CashMovement[];cheques:Cheque[];expenses:Expense[]
  categories:ExpenseCategory[];returns:CustomerReturn[];branding:Branding;coins:number[];chequeDays:number
}
