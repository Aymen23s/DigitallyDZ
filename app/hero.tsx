'use client'
import {useEffect,useRef,useState} from 'react'
import {motion,useReducedMotion,useInView} from 'motion/react'
import {ChevronLeft,ChevronRight,Pause,Play} from 'lucide-react'
import {Logo,pigment} from './art'
import {imageUrl,type Product} from '../lib/catalog'
import type {Language} from '../lib/product-copy'
const slots=[
 [49,51,33,-10,5],[20,30,19,-17,2],[77,25,21,13,3],[78,73,18,16,4],[23,76,16,13,3],[94,47,10,-12,1]
]
export function Orbit({items,show,language,rotation}:{rotation:number,items:Product[],show:(p:Product)=>void,language:Language}){
 const ar=language==='ar',en=language==='en'
 const [position,turn]=useState(0),[paused,pause]=useState(!rotation),[inside,hover]=useState(false)
 const reduced=useReducedMotion(),ref=useRef<HTMLDivElement>(null),seen=useInView(ref)
 const [hidden,hide]=useState(false)
 useEffect(()=>{const update=()=>hide(document.hidden);document.addEventListener('visibilitychange',update);return()=>document.removeEventListener('visibilitychange',update)},[])
 const move=(n:number)=>turn(v=>(v+n+items.length)%items.length)
 const stop=paused||inside||reduced||!seen||hidden
 useEffect(()=>pause(!rotation),[rotation])
 useEffect(()=>{if(stop||items.length<2)return;const id=setInterval(()=>turn(v=>(v+1)%items.length),(rotation||5.5)*1000);return()=>clearInterval(id)},[stop,items.length,rotation])
 if(!items.length)return null
 const front=items[position%items.length]
 return <div className={'orbit'+(stop?' still':'')} ref={ref} dir="ltr" onMouseEnter={()=>hover(true)} onMouseLeave={()=>hover(false)} onFocus={e=>{if(e.target.matches(":focus-visible"))pause(true)}}>
 <div className="tracklines" aria-hidden>{[0,1,2].map(i=><div key={i}><i/></div>)}</div>
 <div className="sky" onTouchStart={e=>e.currentTarget.dataset.x=String(e.touches[0].clientX)} onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-Number(e.currentTarget.dataset.x);if(Math.abs(dx)>45){pause(true);move(dx>0?-1:1)}}}>
 {items.slice(0,6).map((p,i)=>{
 const slot=(i-position%Math.min(6,items.length)+Math.min(6,items.length))%Math.min(6,items.length)
 const [x,y,w,r,z]=slots[slot]
 return <motion.button key={p.id} type="button" aria-label={p.name} className="flying" initial={false} animate={{left:x+'%',top:y+'%',width:w+'%',rotate:r,zIndex:z}} transition={{type:'spring',damping:23,stiffness:125,mass:.82}} onClick={()=>show(p)}>
 <span className={'cube '+p.art} style={{...pigment(p.art),animationDelay:-i*.92+'s'}}><span>{imageUrl(p.image)?<img alt="" src={imageUrl(p.image)} referrerPolicy="no-referrer"/>:<Logo art={p.art}/>}</span></span>
 </motion.button>})}</div>
 {items.length>1&&<div className="carousel"><button aria-label={ar?'السابق':en?'Previous':'Précédent'} onClick={()=>{pause(true);move(-1)}}><ChevronLeft/></button><button className="feature" onClick={()=>show(front)}><motion.span key={front.id} initial={{opacity:.3,y:3}} animate={{opacity:1,y:0}}>{front.name}</motion.span></button><button aria-label={ar?'التالي':en?'Next':'Suivant'} onClick={()=>{pause(true);move(1)}}><ChevronRight/></button>{!reduced&&<button aria-label={paused?(ar?'تشغيل':en?'Play':'Lecture'):(ar?'إيقاف مؤقت':'Pause')} onClick={()=>pause(!paused)}>{paused?<Play/>:<Pause/>}</button>}</div>}</div>
}
