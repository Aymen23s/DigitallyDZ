'use client'
import {createElement,useEffect,useState} from 'react'
import {defaults} from '../../lib/catalog'
import {Brand} from '../art'
import {Copy,Plus,Trash2} from 'lucide-react'
import '../panel.css'
type Row={plan:string,price:string}
type Entry={name:string,rows:Row[],notes:string}
const initial:Entry[]=defaults.products.map(p=>({name:p.name,rows:p.plans.length?p.plans.map(x=>({plan:x.label,price:''})):[{plan:'',price:''}],notes:''}))
export default function PriceSheet(){
 const [draft,set]=useState(initial),[info,note]=useState(''),[issue,warn]=useState(false),[text,show]=useState('')
 useEffect(()=>{try{const v=JSON.parse(localStorage.getItem('dz-plans-v1')||'null');if(Array.isArray(v)&&v.length===initial.length)set(v)}catch{warn(true)}},[])
 function change(){set([...draft]);note('');show('');try{localStorage.setItem('dz-plans-v1',JSON.stringify(draft))}catch{warn(true)}}
 const tally=draft.filter(e=>e.rows.some(r=>r.price.trim())||e.notes.trim()).length
 async function copy(){
 const out=['Digitally DZ — Tarifs en DA',...draft.map((e,i)=>[(i+1)+'. '+e.name,...e.rows.map(r=>(r.plan||'Formule à préciser')+' — '+(r.price.trim()?r.price+' DA':'à confirmer')),e.notes].filter(Boolean).join('\n'))].join('\n\n')
 show(out)
 try{await navigator.clipboard.writeText(out);note('Copié. Collez la liste dans la conversation.')}catch{note('Sélectionnez le texte ci-dessous pour le copier.')}
 }
 return <main className="admin price-sheet"><header><div className="bar wrap"><Brand/><a href="/">Boutique</a>{createElement("xyz-theme")}</div></header>
 <div className="wrap desk">
 <div className="price-overview"><div><div className="owner-kicker">Grille de tarifs · DA</div><h1>Formules et tarifs</h1>
 <p>Modifiez les durées proposées et saisissez vos prix de vente en DA. Ajoutez le type d’accès, le délai de livraison et la garantie. Supprimez les formules indisponibles.</p></div><div className="sheet-progress"><span>Produits renseignés</span><strong>{tally} <small>/ {draft.length}</small></strong><progress value={tally} max={draft.length} aria-label="Produits renseignés"/></div></div>
 <p className="hint">{issue?'Sauvegarde locale impossible. Copiez vos réponses avant de quitter.':'Brouillon enregistré sur cet appareil uniquement. Aucune modification de la boutique.'} Ne saisissez aucun identifiant ni mot de passe.</p>
 {draft.map((e,i)=><details key={i} open={i===0}><summary><div>{i+1}. {e.name}<small>{e.rows.filter(r=>r.price).length} / {e.rows.length} tarifs renseignés</small></div><Plus/></summary>
 {e.rows.map((r,n)=><div className="spread price-row" key={n}><label>Formule et durée<input maxLength={80} placeholder="Nom · durée" value={r.plan} onChange={x=>{r.plan=x.target.value;change()}}/></label><label>Prix / DA<input type="number" inputMode="numeric" min="1" placeholder="DA" value={r.price} onChange={x=>{r.price=x.target.value;change()}}/></label><button aria-label="Retirer" onClick={()=>{e.rows.splice(n,1);change()}}><Trash2/></button></div>)}
 <button onClick={()=>{e.rows.push({plan:'',price:''});change()}}><Plus/>Autre formule</button>
 <label>Détails<textarea rows={3} placeholder="Accès, délai, garantie, conditions…" value={e.notes} onChange={x=>{e.notes=x.target.value;change()}}/></label></details>)}
 {text&&<textarea aria-label="Liste complète" readOnly value={text} rows={12} onFocus={e=>e.target.select()}/>}
 <div className="commit"><div role="status">{info||tally+' / '+draft.length+' produits renseignés'}</div><button className="btn" onClick={copy}><Copy/>Copier la liste</button></div>
 </div></main>
}
