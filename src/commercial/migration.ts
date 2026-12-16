import {check,entity,now,day,uid,type State} from '../domain/model'
import {book,terms,opening} from './parties'
import {openCash,closeCash} from './cash'
import {posDebt,plusDays,PaymentAllocationService} from './ledger'
import {createDocument,line,convert,saveDocument} from './documents'
import {expense} from './treasury'
import {acceptReturn} from './returns'
import type {Document} from './types'

export function migrate(s:State,fresh=false){
  if(s.commerce){
    check(s.commerce.version===2,'Version plus récente. Mise à jour nécessaire.')
    return s
  }
  const previous=structuredClone(s)
  previous.commerce={
    version:2,documents:[],rules:[],entries:[],allocations:[],cash:[],sessions:[],cheques:[],returns:[],expenses:[],
    registers:previous.sites.map(w=>({...entity(),site:w.id,name:'Caisse '+w.name})),
    categories:['Loyer','Électricité','Eau','Transport','Salaires','Maintenance','Internet','Publicité','Fournitures','Autres'].map(name=>({...entity(),name})),
    coins:[50000,30000,20000,10000,5000,2000,1000,500,200,100,50,20,10,5],chequeDays:0,
    branding:{template:'Industrial',logo:'',color:'#ff5c00',address:'',contact:'',tax:'',footer:'Merci de votre confiance',terms:''}
  }
  const p=previous,site=p.sites[0].id
  for(const c of p.customers){
    const legacyBalance=c.balance
    c.terms??=terms()
    c.terms.created=''
    let carried=0
    for(const v of p.sales.filter(v=>v.customer===c.id&&!v.voided&&v.due>0)){
      posDebt(p,v);carried+=v.due
    }
    if(legacyBalance>carried)opening(p,c.id,false,site,legacyBalance-carried)
    c.balance=legacyBalance
  }
  for(const supplier of p.suppliers)supplier.terms??=terms(true)
  if(fresh)sample(p)
  for(const w of p.sites)openCash(p,w.id,0)
  p.revision=uid()
  return p
}
function sample(s:State){
  const site=s.sites[0].id,b=book(s),customer=s.customers[0],supplier=s.suppliers[0],p=s.products[0]
  customer.terms!.tariff='Garage'
  s.customers[1].terms!.type='Revendeur'
  const date=new Date(Date.now()-86400000*8).toISOString()
  const save=(d:Document)=>saveDocument(s,uid(),{...d,date},true)
  const session=openCash(s,site,0)
  closeCash(s,session.id,{},'')
  const order=createDocument(s,'BC',site,supplier.id)
  order.lines=[line(s,order,p,10,p.gross)]
  const receipt=save(convert(s,[save(order)],'BR'))
  save(convert(s,[receipt],'FF'))
  const quote=createDocument(s,'DV',site,customer.id)
  quote.lines=[line(s,quote,p,4)]
  const clientOrder=save(convert(s,[save(quote)],'CC'))
  const delivery=save(convert(s,[clientOrder],'BL'))
  const invoice=convert(s,[delivery],'FA')
  invoice.due=plusDays(day(),-1)
  const posted=save(invoice)
  const debt=b.entries.find(e=>e.source===posted.id)!
  const n=Math.floor(posted.total/4)
  new PaymentAllocationService(s).pay(site,customer.id,false,n,'Virement bancaire',uid(),{[debt.id]:n})
  acceptReturn(s,uid(),{document:posted.id,line:posted.lines[0].id,qty:1,destination:'Disponible',reason:'Erreur de référence',treatment:'Réduction de dette'})
  expense(s,site,{category:b.categories[3].id,amount:12000,note:'Livraison de démonstration',method:'Carte bancaire',attachment:'',recurring:false})
}
