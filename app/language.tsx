'use client'
import {useEffect,useRef,useState} from 'react'
import {AnimatePresence,motion,useReducedMotion} from 'motion/react'
import {Check,ChevronDown,Languages} from 'lucide-react'
import {languages,type Language} from '../lib/product-copy'
const names={fr:'Français',ar:'العربية',en:'English'}
const titles={fr:'Choisir la langue',ar:'اختر اللغة',en:'Choose language'}
export function LanguagePicker({language,onChange}:{language:Language,onChange:(v:Language)=>void}){
 const [open,setOpen]=useState(false),wrap=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),reduce=useReducedMotion()
 useEffect(()=>{
  if(!open)return
  function outside(e:PointerEvent){if(!wrap.current?.contains(e.target as Node))setOpen(false)}
  function escape(e:KeyboardEvent){if(e.key==='Escape'){setOpen(false);trigger.current?.focus()}}
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape)
  return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
 },[open])
 return <div className="language-picker" ref={wrap}>
  <motion.button ref={trigger} type="button" tabIndex={0} className="locale" aria-label={titles[language]} aria-expanded={open} aria-controls="locale-options" whileTap={reduce?undefined:{scale:.94}} onClick={()=>setOpen(!open)}>
   <Languages/><AnimatePresence mode="wait" initial={false}><motion.span key={language} initial={reduce?false:{opacity:0,y:-3}} animate={{opacity:1,y:0}} exit={{opacity:0,y:3}}>{language.toUpperCase()}</motion.span></AnimatePresence><ChevronDown className="locale-chevron" style={{transform:open?'rotate(180deg)':undefined}}/>
  </motion.button>
  <AnimatePresence>{open&&<motion.div id="locale-options" role="group" aria-label={titles[language]} className="language-options" initial={reduce?false:{opacity:0,y:-6,scale:.96}} animate={{opacity:1,y:0,scale:1}} exit={{opacity:0,y:-4,scale:.97}} transition={{duration:reduce?0:.18}}>{languages.map(v=><button type="button" key={v} lang={v} aria-pressed={language===v} onClick={()=>{onChange(v);setOpen(false);trigger.current?.focus({preventScroll:true})}}><span>{names[v]}</span>{v===language&&<Check size={16}/>}</button>)}</motion.div>}</AnimatePresence>
 </div>
}
