import {report} from './domain/report'
import {add,basket,checkout} from './domain/sales'
import {seed} from './domain/seed'
import {entity,uid,check,type State} from './domain/model'
export {money} from './domain/report'
export const depots=['Tunis','Ariana','Ben Arous','Tous les dépôts']
export const periods=["Aujourd’hui","Hier","Cette semaine","Ce mois","Cette année"]
export const date=(offset=0)=>new Date(Date.now()+offset*86400000).toLocaleDateString('fr-FR',{timeZone:'Africa/Tunis'})
export type Snapshot=ReturnType<typeof report>
export type Query={depot:number;period:number}

// Adaptateur de compatibilité pour les six tests historiques de la phase 1.
let fixture:State
export const products:State['products']=[]
export const service={
  async load(q:Query){
    fixture??=seed()
    if(!products.length)products.push(...fixture.products)
    return report(fixture,fixture.sites[q.depot]?.id||'',q.period)
  },
  async sell({depot,product,qty}:{depot:number;product:number;qty:number}){
    check([depot,product,qty].every(Number.isInteger)&&depot>=0&&depot<3&&product>=0&&product<4&&qty>0&&qty<=99,'Vente invalide')
    fixture??=seed()
    const p=fixture.products[product],c=basket(fixture.sites[depot].id)
    add(fixture,c,p.id)
    c.lines[0].qty=qty
    checkout(fixture,uid(),c,[{...entity(),method:'Espèces',amount:p.price*qty}])
  }
}
