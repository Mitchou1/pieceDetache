import {z} from 'zod'
import {entity,check,find,tenant,now,type Product,type State,type WarehouseLocation} from './model'
import {cost} from './finance'
export const normalize=(s:string)=>s.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]/gu,'')
export function blank(s:State):Product{
  return {...entity(),name:'',ref:'',manufacturer:'',barcode:'',brand:s.brands[0].id,category:s.categories[0].id,
    sub:'',aliases:'',unit:'Pièce',description:'',active:true,attributes:{},gross:0,discount:0,fees:0,price:0,
    vat:s.settings.vat,pro:0,floor:0,references:[],offers:[],vehicles:[]}
}
const amount=z.number().int().min(0).max(1e10)
const rate=z.number().min(0).max(100)
const schema=z.object({
  name:z.string().trim().min(1),ref:z.string().trim().min(1),unit:z.string().trim().min(1),
  gross:amount,discount:rate,fees:amount,price:amount.positive(),vat:rate,pro:amount,floor:amount,
  offers:z.array(z.object({price:amount,delay:amount,minimum:amount}))
})
export function saveProduct(s:State,p:Product,at=now()){
  check(p.company===tenant&&schema.safeParse(p).success&&normalize(p.ref),'Désignation, référence, unité et prix TTC positif requis. Vérifiez les montants.')
  check(!p.barcode||normalize(p.barcode),'Code-barres invalide')
  check(p.floor<=p.price&&(!p.pro||p.pro>=p.floor),'Prix inférieur au minimum autorisé')
  find(s.brands,p.brand)
  check(!find(s.categories,p.category).parent,'Catégorie principale invalide')
  if(p.sub)check(find(s.categories,p.sub).parent===p.category,'Sous-catégorie incompatible')
  for(const v of p.vehicles)check(v.make.trim()&&v.model.trim()&&v.source.trim()&&(!v.start||!v.end||+v.start<=+v.end),'Compatibilité incomplète ou sans source')
  check(new Set(p.offers.map(o=>o.supplier)).size===p.offers.length,'Fournisseur déjà associé')
  for(const o of p.offers)find(s.suppliers,o.supplier)
  for(const other of s.products){
    if(other.id===p.id||other.company!==p.company)continue
    check(normalize(other.ref)!==normalize(p.ref),'Référence interne déjà utilisée')
    check(!p.barcode||normalize(other.barcode)!==normalize(p.barcode),'Code-barres déjà utilisé')
    for(const o of p.offers)check(!o.ref||!other.offers.some(x=>x.supplier===o.supplier&&normalize(x.ref)===normalize(o.ref)),'Référence déjà utilisée pour ce fournisseur')
  }
  const old=s.products.find(x=>x.id===p.id)
  if(!old||old.price!==p.price||cost(old)!==cost(p))s.prices.push({...entity(),product:p.id,price:p.price,cost:cost(p),at})
  if(old)Object.assign(old,structuredClone(p))
  else s.products.push(structuredClone(p))
}
export const locationText=(l:WarehouseLocation)=>[l.zone,l.rack,l.shelf,l.bin].filter(Boolean).join(' / ')
