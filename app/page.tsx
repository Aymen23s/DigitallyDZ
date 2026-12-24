'use client'
import {ReceiptInput} from './receipt'
import {createElement,type CSSProperties,useState,useRef,useEffect} from 'react'
import {AnimatePresence,MotionConfig,motion,useReducedMotion} from 'motion/react'
import {Check,ChevronRight,Copy,Heart,Languages,Layers,LifeBuoy,MessagesSquare,PackageCheck,Palette,Search,ShoppingBag,Sparkles,Trash2,Tv,X,Plus,CheckCircle2,Menu,ArrowDown} from 'lucide-react'
import {Brand,Cover,Logo} from './art'
import {Orbit} from './hero'
import {defaults,fromPrice,steps,money,sales,link,hydrate,highlighted,ready,type Store,type Order,type Product} from '../lib/catalog'
type Line={id:string,plan:number,label:string,price:number|null}
const categoriesIcons=[Layers,Tv,Sparkles,Palette,MessagesSquare,ShoppingBag]
const support=['whatsapp','telegram','facebook','tiktok'] as const
const firstPlans=(p:Product)=>p.plans.findIndex(o=>o.enabled)
function read<T,>(k:string,v:T):T{try{return JSON.parse(localStorage.getItem('digitally-'+k)||'null')??v}catch{return v}}
function put(k:string,v:unknown){try{localStorage.setItem('digitally-'+k,JSON.stringify(v))}catch{}}
function tilt(e:React.PointerEvent<HTMLElement>){
 if(e.pointerType!=='mouse'||!matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches)return
 const el=e.currentTarget,box=el.getBoundingClientRect()
 el.style.setProperty('--rx',((e.clientX-box.left)/box.width-.5)*9+'deg')
 el.style.setProperty('--ry',(0.5-(e.clientY-box.top)/box.height)*9+'deg')
}
function reset(e:React.PointerEvent<HTMLElement>){e.currentTarget.style.removeProperty('--rx');e.currentTarget.style.removeProperty('--ry')}
export default function Page(){
 const [store,setStore]=useState(()=>hydrate(defaults)),[ar,setAr]=useState(false),[query,search]=useState(''),[fav,like]=useState<string[]>([]),[bag,pack]=useState<Line[]>([]),[category,filter]=useState(0),[onlyFav,subset]=useState(false)
 const [dialog,view]=useState(''),[id,choose]=useState(''),[plan,select]=useState(-1),[method,pay]=useState(''),[notice,tell]=useState(''),[code,setCode]=useState(''),[order,setOrder]=useState<Order|null>(null),[busy,wait]=useState(false),[offline,warn]=useState(false)
 const site=store.site, social=site.links, local=(pair:string[])=>ar&&pair[1]?pair[1]:pair[0]
 const copy=(k:keyof typeof site.text)=>local(site.text[k])
 const modal=useRef<HTMLDialogElement>(null),toast=useRef<ReturnType<typeof setTimeout>|null>(null),reduced=useReducedMotion()
 const t=(f:string,a:string)=>ar?a:f
 function message(s:string){tell(s);if(toast.current)clearTimeout(toast.current);toast.current=setTimeout(()=>tell(''),2800)}
 function open(s:string){view(s);if(s==='track')setOrder(null);if(!s)modal.current?.close();else {modal.current?.showModal();if(modal.current)modal.current.scrollTop=0}}
 useEffect(()=>{
 like(read('saved',[]));pack(read('bag',[]));setAr(read('ar',false));setCode(read('last',''))
 function apply(data:Store){
 const current=hydrate(data);setStore(current)
 setAr(read('ar',current.site.language==='ar'))
 document.title=current.site.name+' — '+current.site.text.catalog[0]
 }
 if(window.parent!==window&&new URLSearchParams(location.search).get('preview')==='1'){
 const receive=(e:MessageEvent)=>{if(e.source===parent&&e.origin===location.origin&&e.data?.kind==='show-store')apply({...e.data.store,open:false,methods:[]})}
 window.addEventListener('message',receive);parent.postMessage('preview-ready',location.origin)
 return()=>window.removeEventListener('message',receive)
 }
 if(ready)fetch('/api/store',{cache:'no-store'}).then(async r=>{if(!r.ok)throw Error();apply(await r.json())}).catch(()=>warn(true))
 return()=>{if(toast.current)clearTimeout(toast.current)}
 },[])
 useEffect(()=>{document.documentElement.lang=ar?'ar':'fr';document.documentElement.dir=ar?'rtl':'ltr'},[ar])
 const products=store.products.filter(p=>p.visible)
 const featured=products.filter(p=>p.featured??highlighted.includes(p.art)).slice(0,6)
 const product=products.find(p=>p.id===id)
 const show=(p:Product)=>{choose(p.id);select(firstPlans(p));open('product')}
 const proposal=product?.plans[plan]
 const active=products.filter(p=>(!onlyFav||fav.includes(p.id))&&(!category||p.category===category)&&[p.name,p.fr,p.ar,p.art].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 function toggle(k:string){const exists=fav.includes(k),next=exists?fav.filter(x=>x!==k):[...fav,k];like(next);put('saved',next);message(exists?t('Retiré des favoris','تم الحذف من المفضلة'):t('Ajouté aux favoris','تمت الإضافة إلى المفضلة'))}
 function update(v:Line[]){pack(v);put('bag',v)}
 const cart=bag.flatMap(line=>{const p=products.find(x=>x.id===line.id),o=p?.plans[line.plan];return p&&o?.enabled&&o.label===line.label&&o.price===line.price?[{p,o,line}]:[]})
 const total=cart.reduce((sum,x)=>sum+(x.o.price||0),0),complete=cart.every(x=>!!x.o.price),live=ready&&sales&&store.open&&!offline
 const methods=store.methods.filter(p=>p.enabled&&p.details.trim())
 const chosen=methods.find(x=>x.name===method)
 const price=(n:number|null)=>n?money(n):t('Tarif à venir','السعر قريباً')
 const label=(p:{label:string,ar:string})=>ar&&p.ar?p.ar:p.label
 function add(){
 if(!proposal||!product)return
 if(!cart.some(x=>x.p.id===product.id&&x.line.plan===plan))update([...cart.map(x=>x.line),{id:product.id,plan,label:proposal.label,price:proposal.price}])
 open('bag')
 }
 async function place(data:FormData){
 if(busy||!cart.length)return
 wait(true)
 try{
 let o:Order
 if(live){
 const r=await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lines:cart.map(x=>x.line),method,email:data.get('email'),reference:data.get('ref'),receipt:data.get('receipt')||undefined})})
 if(r.status===422||r.status===413){message(t('Vérifiez le reçu et réessayez.','تحقق من الوصل ثم أعد المحاولة.'));return}
 if(!r.ok)throw Error()
 o=await r.json()
 }else{
 const demoCode='TEST-'+crypto.randomUUID().slice(0,8).toUpperCase()
 o={code:demoCode,created_at:new Date().toISOString(),products:cart.map(x=>({name:x.p.name,label:label(x.o),price:x.o.price||0})),total:complete?total:0,customer:'',method:'Test',reference:'',status:0}
 put(demoCode,o)
 }
 put('last',o.code);setCode(o.code);setOrder(o);update([]);open('success')
 }catch{message(t('Échec. Vérifiez les tarifs et la référence.','تعذر الطلب. تحقق من الأسعار ورقم التحويل.'))}finally{wait(false)}
 }
 async function track(){
 const k=code.trim().toUpperCase()
 wait(true);setOrder(null)
 try{const o=k.startsWith('TEST-')?read(k,null):await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:k})}).then(r=>r.ok?r.json():null)
 if(!o?.code)throw Error();setOrder(o)
 }catch{message(t('Numéro introuvable','رقم الطلب غير موجود'))}finally{wait(false)}
 }
 function favorites(){subset(!onlyFav);filter(0);search('');document.querySelector('#catalogue')?.scrollIntoView()}
 const links=<><a href="#catalogue" onClick={()=>{open('');subset(false);filter(0);search('')}}>{t('Boutique','المتجر')}</a><button onClick={()=>open('track')}>{t('Suivre ma commande','تتبع طلبي')}</button><a href="#aide" onClick={()=>open('')}>{t('Aide','المساعدة')}</a></>
 const socials=<div className="socials">{support.filter(s=>link(social[s])).map(s=><a key={s} aria-label={s} href={social[s]} target="_blank" rel="noreferrer"><Logo art={s}/></a>)}</div>
 const originalFaq=[
 [t('Comment choisir ma formule ?','كيف أختار العرض؟'),t('Ouvrez la fiche du service, comparez les durées et ajoutez la formule souhaitée à votre panier.','افتح صفحة الخدمة وقارن المدد المتاحة ثم أضف العرض إلى السلة.')],
 [t('Comment régler ma commande ?','كيف أدفع؟'),live?t('Au moment du paiement, choisissez votre moyen de transfert et renseignez la référence. Nous vérifions le versement avant la livraison.','اختر طريقة الدفع وأدخل مرجع التحويل. نتحقق من الدفع قبل التسليم.'):t('Le catalogue est en aperçu. Vous pouvez simuler une commande sans paiement ni envoi de coordonnées.','المتجر في وضع المعاينة. يمكنك تجربة الطلب دون دفع أو إرسال معلوماتك.')],
 [t('Comment suivre ma commande ?','كيف أتتبع طلبي؟'),t('Conservez le code affiché à la confirmation et saisissez-le dans « Suivre ma commande ». Les essais restent sur cet appareil.','احتفظ برمز التأكيد وأدخله في «تتبع طلبي». الطلبات التجريبية محفوظة على جهازك فقط.')],
 [t('Le renouvellement est-il automatique ?','هل يتم التجديد تلقائياً؟'),t('Non. Vous choisissez une durée et vous pouvez repasser commande à la fin de votre formule.','لا. اختر المدة التي تناسبك وجدّد طلبك عند انتهاء الاشتراك.')]]
 const faq=[...site.faq.map(v=>[local(v.q),local(v.a)]),...(site.standardFaq?originalFaq:[])]
 const vars={'--mint':site.accent,'--pine':site.background,'--r-lg':site.rounding+'px',...(site.font==='Outfit'?{'--font-display':'var(--font-body)'}:{})} as CSSProperties
 return <MotionConfig reducedMotion="user"><main className="store" style={vars} dir={ar?'rtl':'ltr'} lang={ar?'ar':'fr'}>
 <header><div className="wrap bar"><Brand site={site}/><nav>{links}</nav>
 <div className="tools">{createElement("xyz-theme")}
 <button className="locale" onClick={()=>{put('ar',!ar);setAr(!ar)}}><Languages/>{ar?'FR':'العربية'}</button>
 <button aria-label={t('Favoris','المفضلة')} aria-pressed={onlyFav} onClick={favorites}><Heart fill={onlyFav?'currentColor':'none'}/>{fav.length>0&&<sup>{fav.length}</sup>}</button>
 <button className="basket" onClick={()=>open('bag')} aria-label={t('Panier','السلة')}><ShoppingBag/><span>{t('Panier','السلة')}</span><motion.b key={cart.length} initial={{scale:.65}} animate={{scale:1}}>{cart.length}</motion.b></button>
 <button className="menu" aria-label={ar?"القائمة":"Menu"} onClick={()=>open('nav')}><Menu/></button>
 </div></div></header>
 {copy('notice')&&<div className="announcement">{copy('notice')}</div>}
 <section className="hero">
 <div className={featured.length?'wrap billboard':'wrap billboard solo'}>
 <div className="pitch"><div className="kicker"><i/>{copy('badge')}</div>
 <h1>{copy('heading')}<br/><em>{copy('accent')}</em></h1>
 <p>{copy('intro')}</p>
 <a href="#catalogue" className="btn mint" onClick={()=>{filter(0);search('');subset(false)}}>{copy('button')}<ArrowDown/></a></div>
 <Orbit rotation={site.rotation} items={featured} show={show} ar={ar}/>
 </div></section>
 <section className="wrap catalog" id="catalogue">
 <div className="heading"><h2>{onlyFav?t('Mes favoris','مفضلتي'):copy('catalog')} <small>{active.length}</small></h2>
 <label className="search"><Search/><input type="search" aria-label={t('Rechercher','البحث')} placeholder={t('Rechercher un service…','ابحث عن خدمة…')} value={query} onChange={e=>search(e.target.value)}/></label></div>
 <div className="filters">{site.labels.map((labels,k)=>{const Icon=categoriesIcons[k]||Layers
 return (!k||products.some(p=>p.category===k))&&<button key={k} aria-pressed={category===k} onClick={()=>filter(k)}>{category===k&&<motion.i layoutId="filter" transition={{type:'spring',damping:28,stiffness:340}}/>}<Icon/><span>{local(labels)}</span></button>})}</div>
 {offline&&<p role="alert">{t('Connexion indisponible. Aperçu du catalogue.','الاتصال غير متاح. هذه معاينة فقط.')}</p>}
 <motion.div layout className="grid"><AnimatePresence mode="popLayout" initial={false}>{active.map((p,i)=>{
 const saved=fav.includes(p.id),min=fromPrice(p)
 return <motion.article key={p.id} layout className="cardSlot" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.94}} transition={{duration:reduced?0:.26,delay:Math.min(i*.025,.12)}} onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
 <div className="product-card" style={{animationDelay:Math.min(i,4)*65+'ms'}}>
 <button className="product" onClick={()=>show(p)}><Cover art={p.art} image={p.image}/><div className="pc-body"><h3 dir="auto">{p.name}</h3><p>{ar&&p.ar?p.ar:p.fr}</p>
 <div className="priceRow"><div>{min&&p.plans.filter(v=>v.enabled&&v.price).length>1&&<small>{t('Dès','ابتداءً من')} </small>}<strong dir={min?'ltr':'auto'}>{price(min)}</strong></div><span className="go"><ChevronRight/></span></div></div></button>
 <button className="save" aria-label={t('Favori ','المفضلة ')+p.name} aria-pressed={saved} onClick={()=>toggle(p.id)}><motion.span key={+saved} initial={false} animate={{scale:saved&&!reduced?[1,1.36,1]:1}}><Heart fill={saved?'currentColor':'none'}/></motion.span></button>
 </div></motion.article>})}</AnimatePresence></motion.div>
 {!active.length&&<div className="empty"><Search/><p>{t('Aucune offre dans cette sélection.','لا توجد عروض لهذه الخيارات.')}</p><button className="btn" onClick={()=>{filter(0);search('');subset(false)}}>{t('Tout afficher','عرض الكل')}</button></div>}
 </section>
 <section className="wrap faq" id="aide"><div><h2>{copy('help')}</h2>{link(social.whatsapp)&&<a className="btn outline" href={social.whatsapp}><Logo art="whatsapp"/>{t('Écrire sur WhatsApp','تواصل عبر واتساب')}</a>}</div>
 <div>{copy('conditions')&&<details><summary>{t('Conditions de vente','شروط البيع')}<Plus/></summary><p>{copy('conditions')}</p></details>}{faq.map(([q,a],i)=><details key={i}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div></section>
 <footer><div className="wrap bar"><Brand site={site}/>{socials}{copy('footer')&&<span>{copy('footer')}</span>}</div></footer>
 <dialog ref={modal} aria-label={site.name} onCancel={e=>{e.preventDefault();if(!busy)open('')}} onClick={e=>{if(e.target===modal.current&&!busy)open('')}}>
 <div className="sheet"><button aria-label={t('Fermer','إغلاق')} disabled={busy} className="close" onClick={()=>open('')}><X/></button>
 <motion.div key={dialog} initial={{opacity:0,y:9}} animate={{opacity:1,y:0}} transition={{duration:.23}}>
 {dialog==='nav'&&<div className="drawer">{links}{socials}</div>}
 {dialog==='product'&&product&&<><Cover art={product.art} image={product.image}/><div className="pad"><h2>{product.name}</h2><p>{ar&&product.ar?product.ar:product.fr}</p>
 {proposal?<><h3>{t('Choisir une formule','اختر العرض')}</h3><div className="plans">{product.plans.map((o,i)=>o.enabled&&<button aria-pressed={plan===i} key={i} onClick={()=>select(i)}><i>{i===plan&&<Check/>}</i>{label(o)}<b>{price(o.price)}</b></button>)}</div>
 {!live&&<p className="hint">{t('Aperçu sans paiement. Les formules restent à confirmer.','معاينة دون دفع. العروض قيد التأكيد.')}</p>}
 <button className="btn full" disabled={live&&!proposal.price} onClick={add}><ShoppingBag/>{t('Ajouter au panier','أضف إلى السلة')}</button></>:<p>{t('Les formules seront publiées après confirmation.','سننشر العروض بعد التأكيد.')}</p>}
 {link(social.whatsapp)&&<a className="plain" href={social.whatsapp+'?text='+encodeURIComponent(t('Bonjour '+site.name+', je voudrais des renseignements sur ','أريد معلومات عن ')+product.name)}><Logo art="whatsapp"/>{t('Poser une question','استفسر عن العرض')}</a>}
 </div></>}
 {dialog==='bag'&&<div className="pad"><h2>{t('Mon panier','سلة المشتريات')}</h2>
 {bag.length>cart.length&&<p>{t('Les offres modifiées ou retirées sont exclues.','تم استبعاد العروض المتغيرة أو المحذوفة.')}</p>}
 {cart.map(({p,o,line})=><div className="line" key={p.id+':'+line.plan}><div><b>{p.name}</b><small>{label(o)}</small></div><strong>{price(o.price)}</strong><button aria-label={t('Retirer ','حذف ')+p.name} onClick={()=>update(cart.filter(x=>x.line!==line).map(x=>x.line))}><Trash2/></button></div>)}
 {cart.length?<><div className="total">Total <b>{price(complete?total:null)}</b></div>
 {!live&&<p className="hint">{t('Essai sur cet appareil. Aucun paiement ni livraison.','تجربة على هذا الجهاز دون دفع أو تسليم.')}</p>}
 <button disabled={busy||(live&&(!complete||!methods.length))} className="btn full" onClick={()=>{if(live){pay(methods[0].name);open('pay')}else place(new FormData())}}>{live?t('Passer au paiement','الدفع'):t('Simuler la commande','تجربة الطلب')}</button></>:<p>{t('Votre panier est vide.','سلتك فارغة.')}</p>}
 <button className="plain" onClick={()=>open('')}>{t('Continuer mes achats','متابعة التسوق')}</button></div>}
 {dialog==='pay'&&live&&<form className="pad" onSubmit={e=>{e.preventDefault();place(new FormData(e.currentTarget))}}><h2>{t('Paiement','الدفع')}</h2>
 <p>{t('Total à régler','المبلغ الإجمالي')} <b>{money(total)}</b></p>
 <label>{t('E-mail de livraison','بريد التسليم')}<input type="email" required maxLength={200} name="email"/></label>
 <label>{t('Mode de paiement','طريقة الدفع')}<select disabled={busy} value={method} onChange={e=>pay(e.target.value)}>{methods.map(m=><option key={m.name}>{m.name}</option>)}</select></label>
 <p className="hint">{chosen?.details}</p>{copy('conditions')&&<p>{copy('conditions')}</p>}
 <label>{t('Référence du transfert','رقم التحويل')}<input required minLength={3} maxLength={90} name="ref"/></label>
 <p>{t('Livraison par e-mail après vérification manuelle.','التسليم عبر البريد بعد التحقق من التحويل.')}</p>
 <ReceiptInput key={method} ar={ar} required={chosen?.receiptRequired} disabled={busy}/></form>}
 {dialog==='success'&&order&&<div className="pad receipt"><CheckCircle2/><h2>{order.code.startsWith('TEST-')?t('Essai enregistré','تمت التجربة'):t('Commande reçue','تم استلام الطلب')}</h2>
 <p>{t('Gardez ce code pour le suivi.','احتفظ بهذا الرمز لتتبع الطلب.')}</p><button className="copy" onClick={async()=>{try{await navigator.clipboard.writeText(order.code);message(t('Code copié','تم النسخ'))}catch{message(t('Copiez ce numéro','انسخ الرمز'))}}}>{order.code}<Copy/></button><button className="btn full" onClick={()=>open('track')}>{t('Suivre ma commande','تتبع طلبي')}</button></div>}
 {dialog==='track'&&<div className="pad"><h2>{t('Suivi de commande','تتبع الطلب')}</h2><form onSubmit={e=>{e.preventDefault();track()}}><label>{t('Code de commande','رمز الطلب')}<input dir="ltr" required maxLength={50} value={code} onChange={e=>{setCode(e.target.value);setOrder(null)}}/></label><button className="btn full" disabled={busy}>{t('Vérifier','تحقق')}</button></form>
 {order&&<div className="hint"><b>{order.code.startsWith('TEST-')?t('Simulation','تجريبي'):steps[order.status][+ar]}</b>{order.products.map((x,i)=><div className="line" key={i}><div>{x.name}<small>{x.label}</small></div>{price(x.price)}</div>)}</div>}</div>}
 </motion.div></div>{notice&&<div className="toast" role="status">{notice}</div>}</dialog>
 {notice&&!dialog&&<div className="toast" role="status">{notice}</div>}
 </main></MotionConfig>
}
