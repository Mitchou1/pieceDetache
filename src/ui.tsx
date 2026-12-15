import {useEffect,useRef,type ReactNode} from 'react'
import {motion} from 'motion/react'
import {X} from 'lucide-react'

export function Modal({title,close,children}:{title:string,close:()=>void,children:ReactNode}){
  const ref=useRef<HTMLDialogElement>(null)
  useEffect(()=>{ref.current?.showModal()},[])
  return <dialog ref={ref} aria-label={title} onCancel={close} className="card w-md max-w-[94vw] p-6">
    <motion.div initial={{y:12}} animate={{y:0}}>
      <div className="flex items-center justify-between mb-5"><h2>{title}</h2>
        <button className="icon" aria-label="Fermer" onClick={close}><X/></button>
      </div>
      {children}
    </motion.div>
  </dialog>
}
