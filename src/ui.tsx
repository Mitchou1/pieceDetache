import {Context} from './workspace'
import {useContext} from 'react'
import {useEffect,useRef,type ReactNode} from 'react'
import {motion} from 'motion/react'
import {X} from 'lucide-react'

export function Modal({title,close,children}:{title:string,close:()=>void,children:ReactNode}){
  const ref=useRef<HTMLDialogElement>(null)
  const state=useContext(Context)
  useEffect(()=>{ref.current?.showModal()},[])
  return <dialog ref={ref} aria-label={title} onCancel={close} className="card w-md max-w-[94vw] p-6">
    <motion.div initial={{y:12}} animate={{y:0}}>
      <div className="flex items-center justify-between mb-5"><h2>{title}</h2>
        <button className="icon" aria-label="Fermer" onClick={close}><X/></button>
      </div>
      {state?.failure&&<p role="alert" className="text-red-500 mb-3">{state.failure}</p>}
      {children}
    </motion.div>
  </dialog>
}
