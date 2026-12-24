import {Plus, Trash2, ArrowUp, ArrowDown} from 'lucide-react'
import {useState} from 'react'
import {imageUrl,type Site,settings} from '../../lib/catalog'

export function Picture({title,value,save}:{title:string,value?:string,save:(s:string)=>void}){
 const [error,note]=useState('')
 async function choose(file?:File){
  if(!file)return
  try{
   if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>6000000)throw Error()
   const image=await createImageBitmap(file)
   const ratio=Math.min(1,620/Math.max(image.width,image.height))
   const canvas=document.createElement('canvas')
   canvas.width=Math.max(1,Math.round(image.width*ratio))
   canvas.height=Math.max(1,Math.round(image.height*ratio))
   canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height);image.close()
   const data=canvas.toDataURL('image/webp',.84)
   if(data.length>220000)throw Error()
   save(data);note('')
  }catch{note('Essayez une image plus petite en PNG, JPEG ou WebP (6 Mo maximum).')}
 }
 return <div className="picture">
 {imageUrl(value)&&<img alt="" src={imageUrl(value)}/>}
 <label>{title}<input type="file" accept="image/png,image/jpeg,image/webp" onChange={e=>{choose(e.target.files?.[0]);e.target.value=''}}/></label>
 {value?.startsWith('data:')?null:<label>Ou lien HTTPS<input type="url" placeholder="https://…" value={value||''} onChange={e=>save(e.target.value)}/></label>}
 {value&&<button onClick={()=>save('')}><Trash2/>Retirer</button>}
 {error&&<p role="alert">{error}</p>}</div>
}
export function Sort({items,index,edit}:{items:unknown[],index:number,edit:()=>void}){
 function move(by:number){items.splice(index+by,0,items.splice(index,1)[0]);edit()}
 return <span className="sort"><button disabled={!index} onClick={()=>move(-1)} aria-label="Monter"><ArrowUp/></button><button disabled={index===items.length-1} onClick={()=>move(1)} aria-label="Descendre"><ArrowDown/></button></span>
}
function Pair({title,values,edit,long=false}:{title:string,values:string[],edit:()=>void,long?:boolean}){
 return <div className="pair">{values.map((v,i)=><label key={i}>{title} · {['FR','AR','EN'][i]||'EN'}
 {long?<textarea rows={3} maxLength={800} dir={i===1?'rtl':'ltr'} value={v} onChange={e=>{values[i]=e.target.value;edit()}}/>:<input maxLength={90} dir={i===1?'rtl':'ltr'} value={v} onChange={e=>{values[i]=e.target.value;edit()}}/>}</label>)}</div>
}
const labels={badge:'Surtitre',heading:'Titre',accent:'Deuxième ligne',intro:'Introduction',button:'Bouton principal',catalog:'Titre du catalogue',help:'Aide',notice:'Annonce (facultatif)',footer:'Pied de page',conditions:'Conditions de vente, garantie et livraison'}
export function Editor({site:s,tab,edit}:{site:Site,tab:number,edit:()=>void}){
 return <div className="edit-site">
 {tab===3&&<>
 <h2>Vitrine</h2>
 <p>Vous pouvez laisser les champs facultatifs vides. La version française sert de repli.</p>
 <div className="pair"><label>Nom de la boutique<input maxLength={34} value={s.name} onChange={e=>{s.name=e.target.value;edit()}}/></label>
 <label>Langue à la première visite<select value={s.language} onChange={e=>{s.language=e.target.value;edit()}}><option value="fr">Français</option><option value="ar">العربية</option><option value="en">English</option></select></label></div>
 {(Object.keys(labels) as (keyof typeof labels)[]).map(k=><Pair key={k} title={labels[k]} values={s.text[k]} long={['intro','conditions','footer'].includes(k)} edit={edit}/>)}
 </>}
 {tab===4&&<>
 <h2>Identité visuelle</h2>
 <Picture title="Logo" value={s.logo} save={v=>{s.logo=v;edit()}}/>
 <section className="sample" style={{background:s.background,borderRadius:s.rounding}}>
 <h2 style={{fontFamily:s.font==='Outfit'?'var(--font-body)':'var(--font-display)'}}>{s.text.heading[0]} <em style={{color:s.accent}}>{s.text.accent[0]}</em></h2>
 <span style={{background:s.accent,color:s.background}}>{s.text.button[0]}</span></section>
 <div className="fields">
 <label>Fond foncé<input type="color" value={s.background} onChange={e=>{s.background=e.target.value;edit()}}/></label>
 <label>Accent clair<input type="color" value={s.accent} onChange={e=>{s.accent=e.target.value;edit()}}/></label>
 <label>Police des titres<select value={s.font} onChange={e=>{s.font=e.target.value;edit()}}><option>Fraunces</option><option>Outfit</option></select></label>
 <label>Arrondi · {s.rounding} px<input type="range" min={0} max={36} value={s.rounding} onChange={e=>{s.rounding=+e.target.value;edit()}}/></label>
 <label>Carrousel automatique<select value={s.rotation} onChange={e=>{s.rotation=+e.target.value;edit()}}>{[1.2,2,3,8,12].map(v=><option value={v} key={v}>{v?v+' s':'Désactivé'}</option>)}</select></label></div>
 <button onClick={()=>{const {background,accent,font,rounding,rotation}=settings;Object.assign(s,{background,accent,font,rounding,rotation});edit()}}>Rétablir le style initial</button>
 <h2>Réseaux sociaux</h2><p>Effacez un lien pour masquer son icône. Utilisez un lien wa.me pour WhatsApp.</p>
 <div className="pair">{(Object.keys(s.links) as (keyof Site['links'])[]).map(k=><label key={k}>{k}<input maxLength={360} type="url" value={s.links[k]} onChange={e=>{s.links[k]=e.target.value.trim();edit()}}/></label>)}</div>
 </>}
 {tab===5&&<>
 <h2>Questions fréquentes</h2>
 <label><input type="checkbox" checked={s.standardFaq} onChange={()=>{s.standardFaq=!s.standardFaq;edit()}}/> Inclure les quatre réponses standard après vos questions</label>
 {s.faq.map((item,i)=><section className="payCard" key={i}>
 <Pair title="Question" values={item.q} edit={edit}/><Pair title="Réponse" long values={item.a} edit={edit}/>
 <div className="spread"><Sort items={s.faq} index={i} edit={edit}/><button onClick={()=>{s.faq.splice(i,1);edit()}}><Trash2/>Supprimer</button></div></section>)}
 <button onClick={()=>{s.faq.push({q:['','',''],a:['','','']});edit()}}><Plus/>Question</button>
 </>}
 </div>
}
export function CategoryEditor({s,edit,remove}:{s:Site,edit:()=>void,remove:(n:number)=>void}){
 return <details><summary>Catégories<Plus/></summary>
 {s.labels.map((category,i)=><div className="categoryEdit" key={i}><Pair title={i?'Catégorie '+i:'Filtre général'} values={category} edit={edit}/>{i>0&&s.labels.length>2&&<button aria-label="Retirer la catégorie" onClick={()=>remove(i)}><Trash2/></button>}</div>)}
 <button onClick={()=>{s.labels.push(['','','']);edit()}}><Plus/>Catégorie</button>
 </details>
}
