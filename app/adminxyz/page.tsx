'use client'
import {createClient} from '@supabase/supabase-js'
import {Finance,Pricing,assignIds,retainedCosts,type Costs} from './finance'
import {Editor,CategoryEditor,Picture,Sort} from './settings'
import {createElement,useState,useEffect,useRef} from 'react'
import {Brand,Cover} from '../art'
import {hydrate,highlighted,link,imageUrl,defaults,money,ready,sales,steps,supaUrl,publishable,type Product,type Order,type Store} from '../../lib/catalog'
import {ReceiptInput} from '../receipt'
import {TelegramSettings} from './telegram'
import {englishDuration,languages} from '../../lib/product-copy'
import {Paperclip,Plus,Trash2,Save,LogOut,Check,RotateCcw,LockKeyhole,Package,ClipboardList,CreditCard,PanelTop,Palette,CircleHelp,ChartNoAxesCombined,Send} from 'lucide-react'
import '../panel.css'
const art=[...defaults.products.map(p=>p.art),'other']
const db=ready?createClient(supaUrl!,publishable!,{auth:{storageKey:'digitally-owner',detectSessionInUrl:false}}):null
const errorText='Session expirée ou accès refusé. Reconnectez-vous.'
const panelTabs=[{label:'Produits',icon:Package},{label:'Commandes',icon:ClipboardList},{label:'Paiements',icon:CreditCard},{label:'Vitrine',icon:PanelTop},{label:'Style et liens',icon:Palette},{label:'FAQ',icon:CircleHelp},{label:'Finances',icon:ChartNoAxesCombined},{label:'Telegram',icon:Send}]
function ReceiptReview({order,refresh}:{order:Order,refresh:()=>Promise<void>}){
 const [jpeg,set]=useState(''),[busy,wait]=useState(false),[error,note]=useState(''),[zoom,enlarge]=useState(false)
 async function show(){
  if(!db||busy)return
  if(jpeg){set('');enlarge(false);return}
  wait(true);note('')
  try{
   const {data,error}=await db.from('dz_orders').select('receipt_jpeg').eq('code',order.code).single()
   if(error||!data?.receipt_jpeg)note('Reçu indisponible. Actualisez les commandes.')
   else set(data.receipt_jpeg)
  }catch{note('Connexion indisponible.')}finally{wait(false)}
 }
 async function clear(){
  if(!db||busy||!confirm('Supprimer définitivement cette image ? La commande et sa référence seront conservées.'))return
  wait(true);note('')
  try{
   const {error,data}=await db.from('dz_orders').update({receipt_jpeg:null}).eq('code',order.code).eq('status',order.status).select('code')
   if(error||!data?.length){note('Impossible de supprimer le reçu. Actualisez les commandes.');return}
   set('');await refresh()
  }catch{note('Connexion indisponible.')}finally{wait(false)}
 }
 return <section className="reviewPayment">
 {order.status===0&&<p>Vérifiez le crédit de {money(order.total)} et la référence sur votre relevé {order.method} avant de valider. Une capture seule ne suffit pas.</p>}
 {order.has_receipt?<><div className="spread">
 <button type="button" disabled={busy} aria-expanded={!!jpeg} onClick={show}><Paperclip size={16}/>{jpeg?'Masquer le reçu':'Voir le reçu'}</button>
 {jpeg&&<button onClick={()=>enlarge(!zoom)}>{zoom?'Réduire':'Agrandir'}</button>}
 {jpeg&&order.status!==0&&<button disabled={busy} onClick={clear}><Trash2 size={16}/>Supprimer le reçu</button>}</div>
 {jpeg&&<div className="receiptImage" tabIndex={0}><img className={zoom?'zoom':''} alt="Reçu du transfert" src={'data:image/jpeg;base64,'+jpeg}/></div>}
 </>:<small>Aucun reçu joint</small>}
 {error&&<small role="alert">{error}</small>}
 </section>
}
export default function Admin(){
 const [config,set]=useState<ReturnType<typeof hydrate>>(),[tab,go]=useState(0),[rev,revision]=useState(0),[busy,wait]=useState(false),[info,note]=useState(''),[changed,dirty]=useState(false),[orders,saveOrders]=useState<Order[]>([]),[search,find]=useState('')
 const [costs,setCosts]=useState<Costs>({})
 const mounted=useRef(true),preview=useRef<HTMLDialogElement>(null),frame=useRef<HTMLIFrameElement>(null)
 function sendPreview(){
  if(!config)return
  frame.current?.contentWindow?.postMessage({kind:'show-store',store:{...config,open:false,methods:[],products:config.products.filter(p=>p.visible)}},location.origin)
 }
 useEffect(()=>{
  function handle(e:MessageEvent){if(e.origin===location.origin&&e.source===frame.current?.contentWindow&&e.data==='preview-ready')sendPreview()}
  window.addEventListener('message',handle)
  return()=>window.removeEventListener('message',handle)
 },[config])
 async function load(){
 if(!db)return
 wait(true)
 try{
 const {data,error}=await db.from('dz_store').select('data,revision,supplier_costs').eq('id',1).single()
 if(!data||error){set(undefined);note(errorText);return}
 if(!mounted.current)return
 assignIds(data.data.products)
 setCosts(data.supplier_costs)
 set(hydrate(data.data));revision(data.revision);dirty(false);note('')
 await refresh()
 }catch{note('Connexion interrompue. Réessayez.')}finally{wait(false)}
 }
 useEffect(()=>{
 mounted.current=true
 if(db)db.auth.getSession().then(({data})=>{if(mounted.current&&data.session)load()})
 const subscription=db?.auth.onAuthStateChange(event=>{if(event==='SIGNED_OUT'){set(undefined);setCosts({});saveOrders([]);dirty(false)}})
 return()=>{mounted.current=false;subscription?.data.subscription.unsubscribe()}
 },[])
 useEffect(()=>{function leave(e:BeforeUnloadEvent){if(changed){e.preventDefault();e.returnValue=''}}window.addEventListener('beforeunload',leave);return()=>window.removeEventListener('beforeunload',leave)},[changed])
 async function refresh(){
 if(!db)return
 const {data,error}=await db.from('dz_orders').select('code,created_at,products,total,customer,method,reference,status,has_receipt').order('created_at',{ascending:false}).limit(500)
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
 const {products,methods,open,site}=config
 assignIds(products)
 const supplier_costs=retainedCosts(products,costs)
 if(Object.values(supplier_costs).some(x=>!Number.isSafeInteger(x)||x<0||x>999999999))return note('Les achats doivent être des montants entiers en DA, positifs ou nuls.')
 if(!site.name.trim()||[site.text.heading,site.text.button,site.text.catalog,...site.labels,...site.faq.flatMap(f=>[f.q,f.a])].some(v=>!v[0].trim()))return note('Complétez les noms, titres et questions en français.')
 if(Object.values(site.links).some(x=>x&&!link(x))||[site.logo,...products.map(x=>x.image)].some(x=>x&&!imageUrl(x)))return note('Utilisez des liens HTTPS valides.')
 if(site.links.whatsapp&&!/^https:\/\/wa\.me\/\d+\/?$/.test(site.links.whatsapp))return note('WhatsApp · utilisez https://wa.me/ suivi du numéro international.')
 if(new Blob([JSON.stringify(config)]).size>1500000)return note('Images trop volumineuses. Remplacez certaines images par des liens HTTPS.')
 if(products.some(p=>!p.name.trim()||p.plans.some(o=>!o.label.trim()||o.price!==null&&(!Number.isSafeInteger(o.price)||o.price<=0))))return note('Vérifiez les noms, les durées et les prix. Laissez vide un prix inconnu.')
 if(methods.some(m=>!m.name.trim()||m.enabled&&!m.details.trim())||new Set(methods.map(m=>m.name.trim().toLowerCase())).size!==methods.length)return note('Indiquez un nom unique et les instructions de chaque mode actif.')
 if(open&&(!sales||!methods.some(m=>m.enabled)||!products.some(p=>p.visible&&p.plans.some(x=>x.enabled&&x.price))))return note('Il faut au moins une formule tarifée et un moyen de paiement actif.')
 wait(true)
 try{
 const {data,error}=await db.from('dz_store').update({data:config,supplier_costs,revision:rev+1}).eq('id',1).eq('revision',rev).select('revision')
 if(error||!data?.length)return note('Non enregistré. La version a changé ou la session a expiré. Actualisez avant de modifier.')
 revision(data[0].revision);dirty(false);note('Modifications enregistrées. Rechargez la boutique pour les voir.')
 }catch{note('Enregistrement impossible. Vérifiez votre connexion.')}finally{wait(false)}
 }
 async function advance(o:Order,n:number){
 if(n===1&&changed){note('Enregistrez vos prix et coûts avant de valider un paiement.');return}
 if(!db||busy||!confirm(['','Le montant et la référence correspondent-ils au crédit sur votre relevé ?','Avez-vous envoyé le produit au client ?','Refuser la commande ?'][n]))return
 wait(true)
 try{const result=await db.from('dz_orders').update({status:n}).eq('code',o.code).eq('status',o.status).select('code')
 note(result.error||!result.data?.length?'Commande modifiée entre-temps. Vérifiez son état.':'Commande mise à jour.');await refresh()}finally{wait(false)}
 }
 const paid=orders.filter(o=>o.status===1||o.status===2)
 return <div className="admin">
 <header><div className="wrap bar"><Brand/><a href="/">Boutique</a>{createElement("xyz-theme")}{config&&<button onClick={async()=>{if(!changed||confirm('Abandonner les modifications ?')){await db?.auth.signOut({scope:'local'});set(undefined);setCosts({});saveOrders([])}}}><LogOut/>Déconnexion</button>}</div></header>
 {!config?<form className="signin" onSubmit={e=>{e.preventDefault();login(new FormData(e.currentTarget))}}>
 <div className="owner-kicker"><LockKeyhole aria-hidden="true"/>Espace propriétaire</div><h1>Administration</h1><p>Connectez-vous avec le compte propriétaire de votre portfolio.</p>
 <label>E-mail<input required name="email" type="email" autoComplete="username"/></label>
 <label>Mot de passe<input type="password" name="password" required autoComplete="current-password"/></label>
 <button className="btn full" disabled={!ready||busy}>{busy?'Connexion…':'Se connecter'}</button>
 <p role="status">{ready?info:'Base de données non configurée sur cet environnement.'}</p>
 </form>:<div className="wrap desk">
 <div className="owner-overview"><div><div className="owner-kicker">Espace propriétaire</div><h1>Gestion de la boutique</h1></div><p className="owner-status">{sales&&config.open?'Commandes ouvertes':'Mode aperçu · Aucun paiement réel'}</p></div>
 <div className="metrics">{[['En ligne',config.products.filter(p=>p.visible).length],['À vérifier',orders.filter(o=>o.status===0).length],['À livrer',orders.filter(o=>o.status===1).length],['Encaissé · 500 dernières',money(paid.reduce((sum,o)=>sum+o.total,0))]].map(([k,v])=><section key={k}>{k}<strong>{v}</strong></section>)}</div>
 <div className="owner-workspace"><div className="panelnav" role="group" aria-label="Sections de gestion">{panelTabs.map(({label,icon:Icon},i)=><button aria-pressed={tab===i} key={label} onClick={()=>go(i)}><Icon aria-hidden="true"/><span>{label}</span></button>)}</div>
 <fieldset key={tab} disabled={busy}>
 {tab===7&&db&&<TelegramSettings db={db}/>}
 {tab===6&&db&&<Finance db={db} products={config.products} costs={costs} edit={edit} dirty={changed}/>}
 {tab>=3&&tab<=5&&<Editor tab={tab} site={config.site} edit={edit}/>}
 {tab===0&&<>
 <div className="spread"><p>Un prix vide affiche « Tarif à venir ». Le formulaire de tarifs est indépendant.</p><a href="/tarifs" target="_blank">Grille à remplir</a></div>
 <CategoryEditor s={config.site} edit={edit} remove={i=>{
 if(config.products.some(p=>p.category===i)){note('Déplacez les produits de cette catégorie avant de la supprimer.');return}
 config.site.labels.splice(i,1);config.products.forEach(p=>{if(p.category>i)p.category--});edit()}}/>
 {config.products.map((p,i)=><details key={p.id}><summary><Cover art={p.art} image={p.image}/><div>{p.name||'Nouveau produit'}<small>{p.plans.filter(o=>o.enabled).length} formule(s) · {p.visible?'Visible':'Masqué'}</small></div><Plus/></summary>
 <div className="spread"><Sort items={config.products} index={i} edit={edit}/><button onClick={()=>{config.products.splice(i+1,0,{...structuredClone(p),plans:p.plans.map(plan=>{
 const uid=crypto.randomUUID()
 if(plan.uid&&costs[plan.uid]!=null)costs[uid]=costs[plan.uid]
 return {...plan,uid}
 }),id:crypto.randomUUID(),name:p.name+' · copie',visible:false,featured:false});edit()}}>Dupliquer</button></div>
 <div className="fields">
 <label>Nom<input maxLength={65} value={p.name} onChange={e=>{p.name=e.target.value;edit()}}/></label>
 <label>Visuel<select value={p.art} onChange={e=>{p.art=e.target.value;edit()}}>{art.map(x=><option key={x}>{x}</option>)}</select></label>
 <label>Catégorie<select value={p.category} onChange={e=>{p.category=Number(e.target.value);edit()}}>{config.site.labels.slice(1).map(([k],i)=><option key={k} value={i+1}>{k}</option>)}</select></label>
 <label>Description française<textarea maxLength={200} value={p.fr} onChange={e=>{p.fr=e.target.value;edit()}}/></label>
 <label>Description arabe<textarea dir="rtl" maxLength={200} value={p.ar} onChange={e=>{p.ar=e.target.value;edit()}}/></label><label>Description anglaise<textarea maxLength={200} value={p.en||''} onChange={e=>{p.en=e.target.value;edit()}}/></label></div>
 <h3>Points forts · un par ligne</h3><div className="fields">{languages.map(lang=><label key={lang}>Points forts · {lang.toUpperCase()}<textarea rows={4} maxLength={600} dir={lang==='ar'?'rtl':'ltr'} value={p.features?.[lang]?.join('\n')||''} onChange={e=>{p.features??={fr:[],ar:[],en:[]};p.features[lang]=e.target.value.split('\n');edit()}}/></label>)}</div>
 <Picture title="Image du produit" value={p.image} save={v=>{p.image=v;edit()}}/>
 <label><input type="checkbox" checked={p.featured??highlighted.includes(p.art)} onChange={e=>{p.featured=e.target.checked;edit()}}/> Mettre à la une (les six premiers produits sélectionnés)</label>
 <label><input type="checkbox" checked={p.visible} onChange={()=>{p.visible=!p.visible;edit()}}/> Visible en boutique</label>
 <h3>Formules</h3>
 {p.plans.map((o,j)=><div className="tier" key={j}>
 <label>Offre et durée<input value={o.label} maxLength={85} placeholder="Pro · 1 mois" onChange={e=>{if(!o.en||o.en===englishDuration(o.label))o.en=englishDuration(e.target.value);o.label=e.target.value;edit()}}/></label>
 <label>En arabe<input dir="rtl" value={o.ar} maxLength={85} onChange={e=>{o.ar=e.target.value;edit()}}/></label>
 <label>En anglais<input value={o.en||''} maxLength={85} onChange={e=>{o.en=e.target.value;edit()}}/></label>

 <label><input type="checkbox" checked={o.enabled} onChange={()=>{o.enabled=!o.enabled;edit()}}/> Active</label>
 <div className="spread"><Sort items={p.plans} index={j} edit={edit}/><button aria-label="Supprimer la formule" onClick={()=>{p.plans.splice(j,1);edit()}}><Trash2/></button></div>
 <Pricing plan={o} costs={costs} edit={edit}/>
 </div>)}
 <div className="spread"><button onClick={()=>{p.plans.push({uid:crypto.randomUUID(),label:'',ar:'',en:'',enabled:true,price:null});edit()}}><Plus/>Formule</button><button className="red" onClick={()=>remove(p)}><Trash2/>Retirer le produit</button></div>
 </details>)}
 <button className="btn outline" onClick={()=>{config.products.push({name:'',id:crypto.randomUUID(),category:config.site.labels.length-1,art:'other',ar:'',fr:'',en:'',features:{fr:[],ar:[],en:[]},visible:false,plans:[]});edit()}}><Plus/>Ajouter un produit</button>
 </>}
 {tab===1&&<>
 <div className="spread"><label>Rechercher<input type="search" value={search} onChange={e=>find(e.target.value)} placeholder="E-mail, référence, produit…"/></label><button onClick={refresh}><RotateCcw/>Actualiser</button></div>
 <p>Totaux sur les 500 dernières commandes. Les essais ne sont pas comptabilisés.</p>
 {orders.length===0&&<p className="hint">Aucune commande à ce jour.</p>}
 {orders.filter(o=>JSON.stringify(o).toLowerCase().includes(search.trim().toLowerCase())).map(o=><details key={o.code}><summary><div>{o.customer}<small>{steps[o.status][0]} · {new Date(o.created_at).toLocaleString('fr-DZ')}{o.has_receipt?' · Reçu joint':''}</small></div>{money(o.total)}</summary>
 <p>{o.code}</p>{o.products.map((x,i)=><p key={i}>{x.name} · {x.label} · {money(x.price)}</p>)}<p>{o.method} · {o.reference}</p><ReceiptReview order={o} refresh={refresh}/><div className="spread">{(o.status===0?[1,3]:o.status===1?[2]:[]).map(n=><button key={n} className="btn" onClick={()=>advance(o,n)}>{['','Valider le paiement','Marquer comme livrée','Refuser'][n]}</button>)}</div></details>)}</>}
 {tab===2&&<><p>Transferts manuels en DA. Indiquez seulement les coordonnées de réception destinées aux acheteurs. Ne saisissez aucun mot de passe.</p>
 {config.methods.map((m,i)=><section className="payCard" key={i}><label>Nom<input maxLength={60} value={m.name} onChange={e=>{m.name=e.target.value;edit()}}/></label>
 <label>Instructions publiques<textarea maxLength={600} value={m.details} onChange={e=>{m.details=e.target.value;edit()}}/></label><div className="spread"><label><input type="checkbox" checked={m.enabled} onChange={()=>{m.enabled=!m.enabled;edit()}}/> Actif</label><label><input type="checkbox" checked={!!m.receiptRequired} onChange={()=>{m.receiptRequired=!m.receiptRequired;edit()}}/> Reçu obligatoire</label><button aria-label="Retirer ce moyen" onClick={()=>{config.methods.splice(i,1);edit()}}><Trash2/></button></div></section>)}
 <button onClick={()=>{config.methods.push({name:'',enabled:false,details:''});edit()}}><Plus/>Ajouter un moyen de paiement</button>
 <details><summary>Tester un reçu</summary><ReceiptInput preview/></details>
 <label><input type="checkbox" disabled={!sales} checked={config.open&&sales} onChange={()=>{config.open=!config.open;edit()}}/> Ouvrir les commandes réelles</label>
 {!sales&&<p className="hint">Les ventes sont désactivées sur cet hébergement de démonstration.</p>}</>}
 </fieldset></div>
 <dialog className="preview" ref={preview} onClose={()=>{if(frame.current)frame.current.src='about:blank'}}>
 <div className="spread"><span>Aperçu privé · Commandes désactivées</span><button onClick={()=>preview.current?.close()}>Fermer</button></div>
 <iframe ref={frame} title="Aperçu de la boutique" src="about:blank"/></dialog>
 <div className="commit"><div role="status">{info||(changed?'Modifications non enregistrées':'')}</div><button onClick={()=>{if(frame.current)frame.current.src='/?preview=1';preview.current?.showModal()}}>Aperçu</button>
 <button className="btn" onClick={save} disabled={!changed||busy}>{changed?<Save/>:<Check/>}{busy?'Patientez…':'Enregistrer'}</button></div>
 </div>}
 </div>
}
