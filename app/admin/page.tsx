'use client'
import {createClient} from '@supabase/supabase-js'
import {useState,useEffect,useRef} from 'react'
import {Brand,Cover} from '../art'
import {categories,defaults,money,ready,sales,steps,supaUrl,publishable,type Product,type Order,type Store} from '../../lib/catalog'
import {Plus,Trash2,Save,LogOut,Check,RotateCcw} from 'lucide-react'
import './panel.css'
const art=[...defaults.products.map(p=>p.art),'other']
const db=ready?createClient(supaUrl!,publishable!,{auth:{storageKey:'digitally-owner',detectSessionInUrl:false}}):null
const errorText='Session expirée ou accès refusé. Reconnectez-vous.'
export default function Admin(){
 const [config,set]=useState<Store>(),[tab,go]=useState(0),[rev,revision]=useState(0),[busy,wait]=useState(false),[info,note]=useState(''),[changed,dirty]=useState(false),[orders,saveOrders]=useState<Order[]>([]),[search,find]=useState('')
 const mounted=useRef(true)
 async function load(){
 if(!db)return
 wait(true)
 try{
 const {data,error}=await db.from('dz_store').select('data,revision').eq('id',1).single()
 if(!data||error){set(undefined);note(errorText);return}
 if(!mounted.current)return
 set(data.data);revision(data.revision);dirty(false);note('')
 await refresh()
 }catch{note('Connexion interrompue. Réessayez.')}finally{wait(false)}
 }
 useEffect(()=>{
 mounted.current=true
 if(db)db.auth.getSession().then(({data})=>{if(mounted.current&&data.session)load()})
 const subscription=db?.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){set(undefined);saveOrders([]);dirty(false)}})
 return()=>{mounted.current=false;subscription?.data.subscription.unsubscribe()}
 },[])
 useEffect(()=>{function leave(e:BeforeUnloadEvent){if(changed){e.preventDefault();e.returnValue=''}}window.addEventListener('beforeunload',leave);return()=>window.removeEventListener('beforeunload',leave)},[changed])
 async function refresh(){
 if(!db)return
 const {data,error}=await db.from('dz_orders').select('*').order('created_at',{ascending:false}).limit(500)
 if(error)note(errorText);else saveOrders(data||[])
 }
 async function login(f:FormData){
 if(!db||busy)return
 wait(true);note('')
 try{const {error}=await db.auth.signInWithPassword({email:String(f.get('email')).trim(),password:String(f.get('password'))})
 if(error){note('Identifiants incorrects ou connexion impossible.');return}
 await load()}catch{note('Connexion indisponible.')}finally{wait(false)}
 }
 function edit(){set({...config!});dirty(true);note('')}
 function remove(p:Product){if(confirm('Retirer « '+p.name+' » du catalogue ?')){config!.products=config!.products.filter(x=>x.id!==p.id);edit()}}
 async function save(){
 if(!config||!db||busy)return
 const {products,methods,open}=config
 if(products.some(p=>!p.name.trim()||p.plans.some(o=>!o.label.trim()||o.price!==null&&(!Number.isSafeInteger(o.price)||o.price<=0))))return note('Vérifiez les noms, les durées et les prix. Laissez vide un prix inconnu.')
 if(methods.some(m=>!m.name.trim()||m.enabled&&!m.details.trim())||new Set(methods.map(m=>m.name.trim().toLowerCase())).size!==methods.length)return note('Indiquez un nom unique et les instructions de chaque mode actif.')
 if(open&&(!sales||!methods.some(m=>m.enabled)||!products.some(p=>p.visible&&p.plans.some(x=>x.enabled&&x.price))))return note('Il faut au moins une formule tarifée et un moyen de paiement actif.')
 wait(true)
 try{
 const {data,error}=await db.from('dz_store').update({data:config,revision:rev+1}).eq('id',1).eq('revision',rev).select('revision')
 if(error||!data?.length)return note('Non enregistré. La version a changé ou la session a expiré. Actualisez avant de modifier.')
 revision(data[0].revision);dirty(false);note('Modifications enregistrées. Rechargez la boutique pour les voir.')
 }finally{wait(false)}
 }
 async function advance(o:Order,n:number){
 if(!db||busy||!confirm(['','Avez-vous vérifié la réception des fonds sur votre compte ?','Avez-vous envoyé le produit au client ?','Refuser la commande ?'][n]))return
 wait(true)
 try{const result=await db.from('dz_orders').update({status:n}).eq('code',o.code).eq('status',o.status).select('code')
 note(result.error||!result.data?.length?'Commande modifiée entre-temps. Vérifiez son état.':'Commande mise à jour.');await refresh()}finally{wait(false)}
 }
 const paid=orders.filter(o=>o.status===1||o.status===2)
 return <div className="admin">
 <header><div className="wrap bar"><Brand/><a href="/">Boutique</a>{config&&<button onClick={async()=>{if(!changed||confirm('Abandonner les modifications ?')){await db?.auth.signOut({scope:'local'});set(undefined);saveOrders([])}}}><LogOut/>Déconnexion</button>}</div></header>
 {!config?<form className="signin" onSubmit={e=>{e.preventDefault();login(new FormData(e.currentTarget))}}>
 <h1>Administration</h1><p>Connectez-vous avec le compte propriétaire de votre portfolio.</p>
 <label>E-mail<input required name="email" type="email" autoComplete="username"/></label>
 <label>Mot de passe<input type="password" name="password" required autoComplete="current-password"/></label>
 <button className="btn full" disabled={!ready||busy}>{busy?'Connexion…':'Se connecter'}</button>
 <p role="status">{ready?info:'Base de données non configurée sur cet environnement.'}</p>
 </form>:<div className="wrap desk">
 <h1>Gestion de la boutique</h1><p>{sales&&config.open?'Commandes ouvertes':'Mode aperçu · Aucun paiement réel'}</p>
 <div className="metrics">{[['En ligne',config.products.filter(p=>p.visible).length],['À vérifier',orders.filter(o=>o.status===0).length],['À livrer',orders.filter(o=>o.status===1).length],['Encaissé',money(paid.reduce((sum,o)=>sum+o.total,0))]].map(([k,v])=><section key={k}>{k}<strong>{v}</strong></section>)}</div>
 <div className="panelnav">{['Produits','Commandes','Paiements'].map((s,i)=><button aria-pressed={tab===i} key={s} onClick={()=>go(i)}>{s}</button>)}</div>
 <fieldset disabled={busy}>
 {tab===0&&<>
 <div className="spread"><p>Un prix vide affiche « Tarif à venir ». Le formulaire de tarifs est indépendant.</p><a href="/tarifs" target="_blank">Grille à remplir</a></div>
 {config.products.map(p=><details key={p.id}><summary><Cover art={p.art}/><div>{p.name||'Nouveau produit'}<small>{p.plans.filter(o=>o.enabled).length} formule(s) · {p.visible?'Visible':'Masqué'}</small></div><Plus/></summary>
 <div className="fields">
 <label>Nom<input maxLength={65} value={p.name} onChange={e=>{p.name=e.target.value;edit()}}/></label>
 <label>Visuel<select value={p.art} onChange={e=>{p.art=e.target.value;edit()}}>{art.map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Catégorie<select value={p.category} onChange={e=>{p.category=Number(e.target.value);edit()}}>{categories.slice(1).map(([k],i)=><option key={k} value={i+1}>{k}</option>)}</select></label>
 <label>Description française<textarea maxLength={200} value={p.fr} onChange={e=>{p.fr=e.target.value;edit()}}/></label>
 <label>Description arabe<textarea dir="rtl" maxLength={200} value={p.ar} onChange={e=>{p.ar=e.target.value;edit()}}/></label></div>
 <label><input type="checkbox" checked={p.visible} onChange={()=>{p.visible=!p.visible;edit()}}/> Visible en boutique</label>
 <h3>Formules</h3>
 {p.plans.map((o,j)=><div className="tier" key={j}>
 <label>Offre et durée<input value={o.label} maxLength={85} placeholder="Pro · 1 mois" onChange={e=>{o.label=e.target.value;edit()}}/></label>
 <label>En arabe<input dir="rtl" value={o.ar} maxLength={85} onChange={e=>{o.ar=e.target.value;edit()}}/></label>
 <label>Prix en DA<input type="number" min={1} value={o.price??''} onChange={e=>{o.price=e.target.value?Number(e.target.value):null;edit()}}/></label>
 <label><input type="checkbox" checked={o.enabled} onChange={()=>{o.enabled=!o.enabled;edit()}}/> Active</label>
 <button aria-label="Supprimer la formule" onClick={()=>{p.plans.splice(j,1);edit()}}><Trash2/></button>
 </div>)}
 <div className="spread"><button onClick={()=>{p.plans.push({label:'',ar:'',enabled:true,price:null});edit()}}><Plus/>Formule</button><button className="red" onClick={()=>remove(p)}><Trash2/>Retirer le produit</button></div>
 </details>)}
 <button className="btn outline" onClick={()=>{config.products.push({name:'',id:crypto.randomUUID(),category:5,art:'other',ar:'',fr:'',visible:false,plans:[]});edit()}}><Plus/>Ajouter un produit</button>
 </>}
 {tab===1&&<>
 <div className="spread"><label>Rechercher<input type="search" value={search} onChange={e=>find(e.target.value)} placeholder="E-mail, référence, produit…"/></label><button onClick={refresh}><RotateCcw/>Actualiser</button></div>
 <p>Totaux sur les 500 dernières commandes. Les essais ne sont pas comptabilisés.</p>
 {orders.length===0&&<p className="hint">Aucune commande à ce jour.</p>}
 {orders.filter(o=>JSON.stringify(o).toLowerCase().includes(search.trim().toLowerCase())).map(o=><details key={o.code}><summary><div>{o.customer}<small>{steps[o.status][0]} · {new Date(o.created_at).toLocaleString('fr-DZ')}</small></div>{money(o.total)}</summary>
 <p>{o.code}</p>{o.products.map((x,i)=><p key={i}>{x.name} · {x.label} · {money(x.price)}</p>)}<p>{o.method} · {o.reference}</p><div className="spread">{(o.status===0?[1,3]:o.status===1?[2]:[]).map(n=><button key={n} className="btn" onClick={()=>advance(o,n)}>{['','Valider le paiement','Marquer comme livrée','Refuser'][n]}</button>)}</div></details>)}</>}
 {tab===2&&<><p>Transferts manuels en DA. Indiquez seulement les coordonnées de réception destinées aux acheteurs. Ne saisissez aucun mot de passe.</p>
 {config.methods.map((m,i)=><section className="payCard" key={i}><label>Nom<input maxLength={60} value={m.name} onChange={e=>{m.name=e.target.value;edit()}}/></label>
 <label>Instructions publiques<textarea maxLength={600} value={m.details} onChange={e=>{m.details=e.target.value;edit()}}/></label><div className="spread"><label><input type="checkbox" checked={m.enabled} onChange={()=>{m.enabled=!m.enabled;edit()}}/> Actif</label><button aria-label="Retirer ce moyen" onClick={()=>{config.methods.splice(i,1);edit()}}><Trash2/></button></div></section>)}
 <button onClick={()=>{config.methods.push({name:'',enabled:false,details:''});edit()}}><Plus/>Ajouter un moyen de paiement</button>
 <label><input type="checkbox" disabled={!sales} checked={config.open&&sales} onChange={()=>{config.open=!config.open;edit()}}/> Ouvrir les commandes réelles</label>
 {!sales&&<p className="hint">Les ventes sont désactivées sur cet hébergement de démonstration.</p>}</>}
 </fieldset>
 <div className="commit"><div role="status">{info||(changed?'Modifications non enregistrées':'')}</div><button className="btn" onClick={save} disabled={!changed||busy}>{changed?<Save/>:<Check/>}{busy?'Patientez…':'Enregistrer'}</button></div>
 </div>}
 </div>
}
