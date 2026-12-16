import {find,integer,type State} from '../domain/model'
import type {SupplierOffer} from './types'
import {book} from './parties'
export function compareOffers(s:State,product:string){
  return find(s.products,product).offers.map(o=>{
    const orders=book(s).documents.filter(d=>d.kind==='BC'&&d.party===o.supplier&&!['Annulé','Brouillon'].includes(d.status)&&d.lines.some(l=>l.product===product))
    const complete=orders.filter(d=>d.status==='Livré').length
    return {...o,name:find(s.suppliers,o.supplier).name,total:o.price+(o.fees||0),
      record:orders.length?complete+' / '+orders.length+' commandes intégralement reçues':'Historique insuffisant'}
  })
}
export function updateOffer(s:State,product:string,id:string,fields:Pick<SupplierOffer,'fees'|'available'>){
  const row=find(find(s.products,product).offers,id)
  integer(fields.fees??0)
  if(fields.available!==undefined)integer(fields.available)
  Object.assign(row,fields)
}
