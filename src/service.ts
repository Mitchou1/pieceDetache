export const depots = ['Dépôt Tunis Nord','Agence Sfax','Centre Sousse','Tous les dépôts']
export const periods = ["Aujourd’hui","Hier","Cette semaine","Ce mois","Cette année"]
export const money = (millimes:number) =>
  (millimes/1000).toLocaleString('fr-FR',{minimumFractionDigits:3,maximumFractionDigits:3})+' TND'
export const date = (offset=0) => new Date(Date.now()+offset*86400000)
  .toLocaleDateString('fr-FR',{timeZone:'Africa/Tunis'})

export const products = [
  {name:'Filtre à huile',ref:'PF-932',price:28500},
  {name:'Plaquettes avant',ref:'PF-615',price:119000},
  {name:'Pneu 205/55 R16',ref:'PF-516',price:340000},
  {name:'Batterie 12V',ref:'PF-043',price:330000}
]
export type Sale = {depot:number,product:number,qty:number}
export type Query = {depot:number,period:number}
export interface DashboardService {
  load(query:Query):Promise<Snapshot>
  sell(sale:Sale):Promise<void>
}
const sales:(Sale & {id:number})[]=[]
export type Snapshot = ReturnType<typeof snapshot>
function snapshot({depot,period}:Query){
  const sites = depot===3?[0,1,2]:[depot]
  const recent = sales.filter(s=>sites.includes(s.depot)&&period!==1)
  const factor = sites.reduce((sum,i)=>sum+[1,.7,.5][i],0)
  const volume = sites.reduce((sum,i)=>sum+Math.round(74*[1,.7,.5][i]*[1,.87,3,12,140][period]),0)
  const extra = recent.reduce((v,s)=>v+s.qty*products[s.product].price,0)
  const revenue = volume*876000+extra
  const stock = Math.round(412640800*factor)-Math.round(.71*sales.filter(s=>sites.includes(s.depot)).reduce((v,s)=>v+s.qty*products[s.product].price,0))
  const invoices = [
    ...recent.map(s=>['TC-'+s.id,products[s.product].name,money(s.qty*products[s.product].price),'Réglée']).reverse(),
    ...['Garage Horizon','Atelier Delta','Client comptoir','Parc Atlas'].map((name,i)=>
      ['FA-'+(1042-i),name,money([1250750,642300,185400,3890000][i]),['Réglée','Partielle','Réglée','Échue'][i]])
  ]
  const month = Number(new Intl.DateTimeFormat('fr',{month:'numeric',timeZone:'Africa/Tunis'}).format(new Date()))
  const trend = [410,526,467,598,560,705].map((n,i)=>({
    label:new Date(2026,month-6+i,1).toLocaleString('fr',{month:'short'}),
    value:Math.round(n*1000000*factor)+(i===5?extra:0)
  }))
  return {revenue,stock,invoices,trend,count:volume+recent.length,factor,
    margin:Math.round(revenue*.29),due:Math.round(7430200*factor)}
}
export const service:DashboardService={
  async load(query){return snapshot(query)},
  async sell(sale){
    const {product,depot,qty}=sale
    if(!Number.isInteger(depot)||depot<0||depot>=depots.length-1||
       !Number.isInteger(product)||!products[product]||
       !Number.isInteger(qty)||qty<1||qty>99){
      throw new Error('Vente invalide')
    }
    sales.push({...sale,id:1043+sales.length})
  }
}
