import {createContext,useContext} from 'react'
import type {Command} from './domain/repository'
import type {Cart,State} from './domain/model'
export interface Workspace {
  currentCart?:{current:Cart|null}
  s:State;site:string;filter:string;page:string;busy:boolean;failure?:string
  go:(page:string,filter?:string)=>void
  siteChange:(site:string)=>void
  run:(title:string,apply:Command,id?:string)=>Promise<boolean>
  show:(id:string)=>void
  lost:(id?:string,name?:string)=>void
  reset:(confirmation:string)=>void
  error:(message:string)=>void
}
export const Context=createContext<Workspace|null>(null)
export function useStore(){
  const c=useContext(Context)
  if(!c)throw Error('Espace non chargé')
  return c
}
