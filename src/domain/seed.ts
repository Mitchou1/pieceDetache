import {entity,tenant,uid,methods,reasons,type State} from './model'
import {categories} from './taxonomy'
import {blank,saveProduct} from './catalog'
import {StockService,scale,balance} from './stock'
import {basket,checkout,add} from './sales'
import {demand} from './operations'
const ago=(days:number)=>new Date(Date.now()-days*86400000).toISOString()
const named=(prefix:string,n:number)=>Array.from({length:n},(_,i)=>({...entity(),name:prefix+' '+String(i+1).padStart(2,'0')}))
export function seed():State{
  const s:State={company:tenant,revision:uid(),audit:[],sales:[],moves:[],stock:{},transfers:[],inventories:[],products:[],prices:[],
    reservations:[],held:[],demands:[],sites:['Tunis','Ariana','Ben Arous'].map(name=>({...entity(),name})),
    categories:categories(),
    suppliers:named('Distribution Démo',20),brands:named('AutoLab',20),customers:named('Garage Démo',50).map(c=>({...c,balance:0})),
    settings:{company:'Pièces Démo TN',vat:19,minimum:5,aliases:{}}}
  const names=['Joint moteur','Filtre à huile','Plaquettes avant','Amortisseur','Rotule de direction','Radiateur','Alternateur','Cardan','Kit embrayage','Batterie 12V','Pneu 205/55 R16','Jante','Huile moteur','Balai essuie-glace','Rétroviseur']
  const first=[1,2,10,9]
  const opening=new StockService(s,uid(),ago(220))
  for(let i=0;i<500;i++){
    const cat=first[i]??i%15
    const price=[28500,119000,340000,330000][i]??(12+i%190)*1000
    const p={...blank(s),category:s.categories[cat].id,brand:s.brands[i%20].id,
      name:names[cat]+(i<4?'':' · Série '+(i+1)),ref:['PF-932','PF-615','PF-516','PF-043'][i]??'DEMO-'+String(1000+i),
      barcode:'00000'+String(100000+i),price,gross:Math.round(price*.57),
      offers:[{...entity(),supplier:s.suppliers[i%20].id,ref:'F-'+(2000+i),price:Math.round(price*.57),minimum:1,delay:3,preferred:true}]}
    saveProduct(s,p,ago(220))
    opening.prepare(p)
    for(const [j,w] of s.sites.entries()){
      const b=balance(s,w.id,p.id)
      opening.configure(w.id,p.id,{...b,location:{...b.location,zone:'Zone '+['A','B','C'][j],rack:'Rayon '+(1+i%12),bin:'Casier '+(1+i%27)}})
      const qty=i<4?40:(i*7+j*11)%39
      if(qty)opening.move(w.id,p.id,'INITIAL_STOCK',qty,'Ouverture démo')
    }
  }
  for(let i=179;i>=0;i--){
    const site=s.sites[i%3].id,p=s.products[(i*13)%500],at=ago(i)
    const stock=new StockService(s,uid(),at)
    stock.move(site,p.id,'PURCHASE_RECEIPT',4,'Réception démo','BR-'+i,p.gross*scale)
    const c=basket(site)
    add(s,c,p.id)
    c.customer=s.customers[i%50].id
    checkout(s,uid(),c,[{...entity(),method:methods[i%5],amount:p.price}],at)
    const requested=i%6===0?s.products.find(x=>balance(s,site,x.id).qty===0)??p:p
    if(i<60)demand(s,{site,product:i%6===1?'':requested.id,name:i%6===1?'REF-X'+i:requested.name,qty:1+i%3,reason:reasons[i%6],
      vehicle:'',alternative:'',result:i%7?'Ouverte':'Récupérée'},at)
  }
  return s
}
