import {check,tenant,uid,now,user,type State} from './model'

export type Command=(draft:State,operation:string)=>void
export interface Repository {
  read():Promise<State>
  commit(expected:string,id:string,action:string,apply:Command):Promise<State>
  reset(expected:string,confirmation:string):Promise<State>
}
export function transact(current:State,expected:string,id:string,action:string,apply:Command){
  check(current.company===tenant&&id,'Entreprise ou opération invalide')
  if(current.audit.some(a=>a.id===id))return current
  check(current.revision===expected,'Données modifiées ailleurs. Rechargez avant de recommencer.')
  const next=structuredClone(current)
  apply(next,id)
  next.audit.push({company:tenant,id,at:now(),action,user})
  next.revision=uid()
  return next
}

// Une transaction englobe lecture, contrôle de version et écriture de l’agrégat.
export class LocalRepository implements Repository {
  private db:Promise<IDBDatabase>
  constructor(private seed:()=>State,name='partflow-local'){
    this.db=new Promise((resolve,reject)=>{
      const request=indexedDB.open(name,1)
      request.onupgradeneeded=()=>request.result.createObjectStore('companies')
      request.onsuccess=()=>resolve(request.result)
      request.onerror=()=>reject(request.error)
      request.onblocked=()=>reject(Error('Fermez les autres onglets puis réessayez.'))
    })
  }
  private async run(change?:(s:State)=>State,archive=false){
    const db=await this.db
    return new Promise<State>((resolve,reject)=>{
      const tx=db.transaction('companies','readwrite')
      const store=tx.objectStore('companies')
      const read=store.get(tenant)
      let result:State
      tx.oncomplete=()=>resolve(result)
      tx.onabort=()=>reject(tx.error||Error('Écriture annulée'))
      read.onsuccess=()=>{
        try{
          const current:State=read.result??this.seed()
          result=change?change(current):current
          if(archive)store.add(current,tenant+'-archive-'+current.revision)
          if(!read.result||current!==result)store.put(result,tenant)
        }catch(e){tx.abort();reject(e)}
      }
    })
  }
  read(){return this.run()}
  commit(expected:string,id:string,action:string,apply:Command){
    return this.run(current=>transact(current,expected,id,action,apply))
  }
  reset(expected:string,confirmation:string){
    return this.run(s=>{
      check(s.revision===expected&&confirmation==='RÉINITIALISER','Confirmation ou version incorrecte')
      return this.seed()
    },true)
  }
}
