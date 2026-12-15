import {entity,find,check,type State} from './model'
import {normalize} from './catalog'
const fields:Record<string,string[]>={
  Pneumatiques:['Largeur','Hauteur','Diamètre','Indice de charge','Indice de vitesse'],
  Batteries:['Capacité Ah','Tension','Courant de démarrage','Polarité'],
  Lubrifiants:['Viscosité','Contenance','Normes'],Filtration:['Hauteur','Diamètre','Type']
}
export const categories=()=>['Moteur','Filtration','Freinage','Suspension','Direction','Refroidissement','Électricité','Transmission','Embrayage','Batteries','Pneumatiques','Jantes','Lubrifiants','Accessoires','Carrosserie'].map(name=>({...entity(),name,parent:'',attributes:fields[name]||[]}))
export function classify(s:State,kind:string,name:string,parent:string){
  name=name.trim()
  check(normalize(name)&&!['__proto__','constructor','prototype'].includes(name),'Libellé invalide')
  if(kind==='Attribut'){
    const row=find(s.categories,parent)
    check(!row.attributes.includes(name),'Attribut existant')
    row.attributes.push(name)
  }else if(kind==='Marque'){
    check(!s.brands.some(b=>normalize(b.name)===normalize(name)),'Marque existante')
    s.brands.push({...entity(),name})
  }else{
    if(parent)find(s.categories,parent)
    check(!s.categories.some(c=>c.parent===parent&&normalize(c.name)===normalize(name)),'Catégorie existante')
    s.categories.push({...entity(),name,parent,attributes:[]})
  }
}
