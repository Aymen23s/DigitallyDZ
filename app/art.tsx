import {imageUrl,type Site} from '../lib/catalog'
import paths from '../lib/icons.json'
import { Box } from 'lucide-react'
import type {CSSProperties} from 'react'
export function Brand({site}:{site?:Site}={}){
 if(site&&(site.name!=='Digitally DZ'||imageUrl(site.logo)))return <a className="brand custom" href="/" dir="auto"><img src={imageUrl(site.logo)||'/mark.svg'} alt=""/><span>{site.name}</span></a>
 return <a href="/" aria-label="Digitally DZ" className="brand" dir="ltr"><img src="/mark.svg" alt=""/>DIGITALLY<img src="/flag.svg" alt="DZ"/></a>}
export function Logo({art}:{art:string}){
 if(art==='netflix')return <svg viewBox="0 0 38 64"><path fill="#b20710" d="M1 1h12v60L1 63zm24 0h12v62l-12-2z"/><path fill="#ff1125" d="M1 1h12l24 62-12-2z"/></svg>
 if(art==='shahid')return <span className="shahidWord">شاهد</span>
 if(art==='capcut')return <svg viewBox="0 0 48 42"><path d="M46 3 4 27v6h39v-6L4 11V8h39v6L4 35m31-2 11 6" stroke="currentColor" fill="none" strokeWidth="3.6" strokeLinejoin="round"/></svg>
 if(art==='prime')return <span className="primeWord">prime<svg viewBox="0 0 86 24"><path d="M3 2Q40 26 78 4Q42 35 3 2M66 4Q75 -1 84 2Q83 11 77 15L80 5Z" fill="currentColor"/></svg></span>
 if(art==='gemini')return <i className="gemstar"/>
 const path=paths[art as keyof typeof paths]
 return path?<svg viewBox="0 0 24 24" fill="currentColor"><path d={path}/></svg>:<Box/>
}
export const palettes:Record<string,string[]>={
 netflix:['#080609','#850b1b','#ff2331'],shahid:['#011527','#01575c','#06f5c1'],prime:['#020e30','#035197','#39cbff'],
 chatgpt:['#001d1d','#097965','#63f1bc'],gemini:['#0e1543','#5247bc','#e6a9ff'],canva:['#2e075d','#5843e0','#12ffea'],
 capcut:['#06080c','#343942','#c6d9ed'],snapchat:['#e6ac00','#ffec00','#fff9ad'],instagram:['#58166d','#e11a69','#ffb332'],facebook:['#071c69','#0855cc','#5cafff'],telegram:['#082469','#007ed1','#79edff']}
export function pigment(art:string){const [a,b,c]=palettes[art]||['#132724','#386f5a','#95e9bd'];return {'--a':a,'--b':b,'--c':c} as CSSProperties}
export function Cover({art,image}:{art:string,image?:string}){
 return <div aria-hidden="true" dir="ltr" className={'cover '+art} style={pigment(art)}>
 <div className="ribbons">{[0,1,2,3,4].map(i=><i key={i} style={{'--i':i} as CSSProperties}/>)}</div>
 <div className="artwork">{imageUrl(image)?<img alt="" src={imageUrl(image)} referrerPolicy="no-referrer"/>:<Logo art={art}/>}</div></div>
}
