'use client'
import {ReceiptInput} from './receipt'
import {LanguagePicker} from './language'
import {languages,localized,englishDuration,type Language} from '../lib/product-copy'
import {createElement,type CSSProperties,useState,useRef,useEffect} from 'react'
import {AnimatePresence,MotionConfig,motion,useReducedMotion} from 'motion/react'
import {Check,ChevronRight,Copy,Heart,Languages,Layers,LifeBuoy,MessagesSquare,PackageCheck,Palette,Search,ShoppingBag,Sparkles,Trash2,Tv,X,Plus,CheckCircle2,Menu,ArrowDown} from 'lucide-react'
import {Brand,Cover,Logo} from './art'
import {Orbit} from './hero'
import {AgentIntro} from './agent-intro'
import {defaults,fromPrice,steps,money,sales,link,hydrate,highlighted,ready,type Store,type Order,type Product} from '../lib/catalog'
type Line={id:string,plan:number,label:string,price:number|null}
const categoriesIcons=[Layers,Tv,Sparkles,Palette,MessagesSquare,ShoppingBag]
const support=['whatsapp','telegram','facebook','tiktok'] as const
const firstPlans=(p:Product)=>{const priced=p.plans.findIndex(o=>o.enabled&&o.price);return priced>=0?priced:p.plans.findIndex(o=>o.enabled)}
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
 const [store,setStore]=useState(()=>hydrate(defaults)),[language,setLanguage]=useState<Language>('fr'),[query,search]=useState(''),[fav,like]=useState<string[]>([]),[bag,pack]=useState<Line[]>([]),[category,filter]=useState(0),[onlyFav,subset]=useState(false)
 const [dialog,view]=useState(''),[id,choose]=useState(''),[plan,select]=useState(-1),[method,pay]=useState(''),[notice,tell]=useState(''),[code,setCode]=useState(''),[order,setOrder]=useState<Order|null>(null),[busy,wait]=useState(false),[offline,warn]=useState(false),[catalogPending,setCatalogPending]=useState(ready)
 const site=store.site, social=site.links, ar=language==='ar', local=(pair:string[])=>localized(pair,language)
 const copy=(k:keyof typeof site.text)=>local(site.text[k])
 const modal=useRef<HTMLDialogElement>(null),toast=useRef<ReturnType<typeof setTimeout>|null>(null),reduced=useReducedMotion()
 const t=(f:string,a:string,e:string)=>language==='en'?e:ar?a:f
 const describe=(p:Product)=>language==='en'?(p.en||p.fr):ar?(p.ar||p.fr):p.fr
 function message(s:string){tell(s);if(toast.current)clearTimeout(toast.current);toast.current=setTimeout(()=>tell(''),2800)}
 function open(s:string){view(s);if(s==='track')setOrder(null);if(!s)modal.current?.close();else {modal.current?.showModal();if(modal.current)modal.current.scrollTop=0}}
 useEffect(()=>{if(dialog==='product')modal.current?.querySelector<HTMLElement>('#offer-title')?.focus({preventScroll:true})},[dialog,id])
 useEffect(()=>{
 like(read('saved',[]));pack(read('bag',[]));setLanguage(read<Language>('language',read('ar',false)?'ar':'fr'));setCode(read('last',''))
 function apply(data:Store){
 const current=hydrate(data);setStore(current);setCatalogPending(false)
 const saved=read<Language>('language',read<boolean>('ar',false)?'ar':(languages.includes(current.site.language as Language)?current.site.language as Language:'fr'))
 setLanguage(languages.includes(saved)?saved:'fr')
 }
 if(window.parent!==window&&new URLSearchParams(location.search).get('preview')==='1'){
 const receive=(e:MessageEvent)=>{if(e.source===parent&&e.origin===location.origin&&e.data?.kind==='show-store')apply({...e.data.store,open:false,methods:[]})}
 window.addEventListener('message',receive);parent.postMessage('preview-ready',location.origin)
 return()=>window.removeEventListener('message',receive)
 }
 if(ready)fetch('/api/store',{cache:'no-store',signal:AbortSignal.timeout(10000)}).then(async r=>{if(!r.ok)throw Error();apply(await r.json())}).catch(()=>{warn(true);setCatalogPending(false)})
 return()=>{if(toast.current)clearTimeout(toast.current)}
 },[])
 useEffect(()=>{document.documentElement.lang=language;document.documentElement.dir=ar?'rtl':'ltr';document.title=site.name+' — '+localized(site.text.catalog,language)},[language,ar,site.name,site.text.catalog])
 const products=store.products.filter(p=>p.visible)
 const featured=products.filter(p=>p.featured??highlighted.includes(p.art)).slice(0,6)
 const product=products.find(p=>p.id===id)
 const show=(p:Product)=>{if(catalogPending)return;choose(p.id);select(firstPlans(p));pay(store.methods.find(m=>m.enabled&&m.details.trim())?.name||'');open('product')}
 const proposal=product?.plans[plan]
 const active=products.filter(p=>(!onlyFav||fav.includes(p.id))&&(!category||p.category===category)&&[p.name,p.fr,p.ar,p.en,p.art].join(' ').toLowerCase().includes(query.trim().toLowerCase()))
 function toggle(k:string){const exists=fav.includes(k),next=exists?fav.filter(x=>x!==k):[...fav,k];like(next);put('saved',next);message(exists?t('Retiré des favoris','تم الحذف من المفضلة',"Removed from favourites"):t('Ajouté aux favoris','تمت الإضافة إلى المفضلة',"Added to favourites"))}
 function update(v:Line[]){pack(v);put('bag',v)}
 const cart=bag.flatMap(line=>{const p=products.find(x=>x.id===line.id),o=p?.plans[line.plan];return p&&o?.enabled&&o.label===line.label&&o.price===line.price?[{p,o,line}]:[]})
 const total=cart.reduce((sum,x)=>sum+(x.o.price||0),0),complete=cart.every(x=>!!x.o.price),live=ready&&sales&&store.open&&!offline&&!catalogPending
 const methods=store.methods.filter(p=>p.enabled&&p.details.trim())
 const chosen=methods.find(x=>x.name===method)
 const price=(n:number|null)=>n?money(n):t('Tarif à venir','السعر قريباً',"Price coming soon")
 const previewNotice=t('Catalogue en avant-première · Aucun paiement accepté','معاينة الكتالوج · لا نقبل المدفوعات',"Catalogue preview · No payments accepted")
 const unavailablePlan=t('Commande à venir','الطلب غير متاح بعد',"Not orderable yet")
 const label=(p:{label:string,ar?:string,en?:string})=>language==='en'?(p.en||englishDuration(p.label)):ar&&p.ar?p.ar:p.label
 function add(){
 if(!proposal||!product)return
 if(!cart.some(x=>x.p.id===product.id&&x.line.plan===plan))update([...cart.map(x=>x.line),{id:product.id,plan,label:proposal.label,price:proposal.price}])
 open('bag')
 }
 async function place(data:FormData,direct=false){
 const lines=direct&&product&&proposal?.enabled?[{p:product,o:proposal,line:{id:product.id,plan,label:proposal.label,price:proposal.price}}]:direct?[]:cart
 const sum=lines.reduce((n,x)=>n+(x.o.price||0),0),priced=lines.every(x=>!!x.o.price)
 if(busy||!lines.length||(live&&(!priced||!chosen)))return
 wait(true)
 try{
 let o:Order
 if(live){
 const r=await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({lines:lines.map(x=>x.line),method,email:data.get('email'),reference:data.get('ref'),receipt:data.get('receipt')||undefined})})
 if(r.status===422||r.status===413){message(t('Vérifiez le reçu et réessayez.','تحقق من الوصل ثم أعد المحاولة.',"Check the receipt and try again."));return}
 if(!r.ok)throw Error()
 o=await r.json()
 }else{
 const demoCode='TEST-'+crypto.randomUUID().slice(0,8).toUpperCase()
 o={code:demoCode,created_at:new Date().toISOString(),products:lines.map(x=>({name:x.p.name,label:label(x.o),price:x.o.price||0})),total:priced?sum:0,customer:'',method:'Test',reference:'',status:0}
 put(demoCode,o)
 }
 put('last',o.code);setCode(o.code);setOrder(o);if(!direct)update([]);open('success')
 }catch{message(t('Échec. Vérifiez les tarifs et la référence.','تعذر الطلب. تحقق من الأسعار ورقم التحويل.',"Order failed. Check the prices and transfer reference."))}finally{wait(false)}
 }
 async function track(){
 const k=code.trim().toUpperCase()
 wait(true);setOrder(null)
 try{const o=k.startsWith('TEST-')?read(k,null):await fetch('/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({code:k})}).then(r=>r.ok?r.json():null)
 if(!o?.code)throw Error();setOrder(o)
 }catch{message(t('Numéro introuvable','رقم الطلب غير موجود',"Order code not found"))}finally{wait(false)}
 }
 function favorites(){subset(!onlyFav);filter(0);search('');document.querySelector('#catalogue')?.scrollIntoView()}
 const links=<><a href="#catalogue" onClick={()=>{open('');subset(false);filter(0);search('')}}>{t('Boutique','المتجر',"Store")}</a><button onClick={()=>open('track')}>{t('Suivre ma commande','تتبع طلبي',"Track my order")}</button><a href="#aide" onClick={()=>open('')}>{t('Aide','المساعدة',"Help")}</a></>
 const socials=<div className="socials">{support.filter(s=>link(social[s])).map(s=><a key={s} aria-label={s} href={social[s]} target="_blank" rel="noreferrer"><Logo art={s}/></a>)}</div>
 const paymentForm=(amount:number,direct=false)=><form className="offer-payment" onSubmit={e=>{e.preventDefault();place(new FormData(e.currentTarget),direct)}}>
 <h3>{t('Mode de paiement','طريقة الدفع',"Payment method")}</h3>
 <div className="payment-options">{methods.map(m=><button type="button" key={m.name} aria-pressed={m.name===method} disabled={busy} onClick={()=>pay(m.name)}><span>{m.name}</span><strong dir="ltr">{money(amount)}</strong>{m.name===method&&<CheckCircle2 size={18}/>}</button>)}</div>
 {chosen&&<div className="payment-instructions"><span>{t('Instructions de paiement','تعليمات الدفع',"Payment instructions")}</span><p>{chosen.details}</p><button type="button" className="plain" onClick={async()=>{try{await navigator.clipboard.writeText(chosen.details);message(t('Instructions copiées','تم نسخ التعليمات',"Instructions copied"))}catch{message(t('Copiez les instructions','انسخ التعليمات',"Copy the instructions"))}}}><Copy/>{t('Copier','نسخ',"Copy")}</button></div>}
 {copy('conditions')&&<p>{copy('conditions')}</p>}
 <label>{t('E-mail de livraison','بريد التسليم',"Delivery email")}<input type="email" required maxLength={200} name="email" autoComplete="email"/></label>
 <label>{t('Référence du transfert','رقم التحويل',"Transfer reference")}<input required minLength={3} maxLength={90} name="ref"/></label>
 <p>{t('Livraison par e-mail après vérification manuelle.','التسليم عبر البريد بعد التحقق من التحويل.',"Email delivery after manual payment verification.")}</p>
 <div className="offer-final"><strong>{t('Total à régler','المبلغ الإجمالي',"Amount due")} <b dir="ltr">{money(amount)}</b></strong><ReceiptInput key={method} language={language} required={chosen?.receiptRequired} disabled={busy||!chosen}/></div>
 </form>
 const originalFaq=[
 [t('Comment choisir ma formule ?','كيف أختار العرض؟',"How do I choose a plan ?"),t('Ouvrez la fiche du service, comparez les durées et ajoutez la formule souhaitée à votre panier.','افتح صفحة الخدمة وقارن المدد المتاحة ثم أضف العرض إلى السلة.',"Open a product, compare the available durations, and add your chosen plan to the cart.")],
 [t('Comment régler ma commande ?','كيف أدفع؟',"How do I pay?"),live?t('Au moment du paiement, choisissez votre moyen de transfert et renseignez la référence. Nous vérifions le versement avant la livraison.','اختر طريقة الدفع وأدخل مرجع التحويل. نتحقق من الدفع قبل التسليم.',"Choose a transfer method at checkout and enter your payment reference. We verify the payment before delivery."):t('Le catalogue est en aperçu. Vous pouvez simuler une commande sans paiement ni envoi de coordonnées.','المتجر في وضع المعاينة. يمكنك تجربة الطلب دون دفع أو إرسال معلوماتك.',"The store is in preview. You can simulate an order without payment or submitting your details.")],
 [t('Comment suivre ma commande ?','كيف أتتبع طلبي؟',"How do I track my order?"),t('Conservez le code affiché à la confirmation et saisissez-le dans « Suivre ma commande ». Les essais restent sur cet appareil.','احتفظ برمز التأكيد وأدخله في «تتبع طلبي». الطلبات التجريبية محفوظة على جهازك فقط.',"Keep the confirmation code and enter it under Track my order. Simulated orders stay on this device.")],
 [t('Le renouvellement est-il automatique ?','هل يتم التجديد تلقائياً؟',"Does my subscription renew automatically?"),t('Non. Vous choisissez une durée et vous pouvez repasser commande à la fin de votre formule.','لا. اختر المدة التي تناسبك وجدّد طلبك عند انتهاء الاشتراك.',"No. Choose a duration and place a new order when your plan ends.")]]
 const faq=[...site.faq.map(v=>[local(v.q),local(v.a)]),...(site.standardFaq?originalFaq:[])]
 const vars={'--mint':site.accent,'--pine':site.background,'--r-lg':site.rounding+'px',...(site.font==='Outfit'?{'--font-display':'var(--font-body)'}:{})} as CSSProperties
 return <MotionConfig reducedMotion="user"><main className="store" style={vars} dir={ar?'rtl':'ltr'} lang={language}>
 <header><div className="wrap bar"><Brand site={site}/><nav>{links}</nav>
 <div className="tools">{createElement("xyz-theme")}
 <LanguagePicker language={language} onChange={v=>{setLanguage(v);put('language',v);tell('')}}/>
 <button aria-label={t('Favoris','المفضلة',"Favourites")} aria-pressed={onlyFav} onClick={favorites}><Heart fill={onlyFav?'currentColor':'none'}/>{fav.length>0&&<sup>{fav.length}</sup>}</button>
 <button className="basket" disabled={catalogPending} onClick={()=>open('bag')} aria-label={t('Panier','السلة',"Cart")}><ShoppingBag/><span>{t('Panier','السلة',"Cart")}</span><motion.b key={cart.length} initial={{scale:.65}} animate={{scale:1}}>{cart.length}</motion.b></button>
 <button className="menu" aria-label={t("Menu","القائمة","Menu")} onClick={()=>open('nav')}><Menu/></button>
 </div></div></header>
 {copy('notice')&&<div className="announcement">{copy('notice')}</div>}
 {!live&&<div className="announcement" role="status">{previewNotice}</div>}
 <section className="hero">
 <div className={featured.length?'wrap billboard':'wrap billboard solo'}>
 <div className="pitch"><AgentIntro badge={copy('badge')} heading={copy('heading')} accent={copy('accent')} intro={copy('intro')} language={language}/>
 <a href="#catalogue" className="btn mint" onClick={()=>{filter(0);search('');subset(false)}}>{copy('button')}<ArrowDown/></a></div>
 <Orbit rotation={site.rotation} items={featured} show={show} language={language}/>
 </div></section>
 <section className="wrap catalog" id="catalogue">
 <div className="heading"><h2>{onlyFav?t('Mes favoris','مفضلتي',"My favourites"):copy('catalog')} <small>{catalogPending?'…':active.length}</small></h2>
 <label className="search"><Search/><input type="search" aria-label={t('Rechercher','البحث',"Search")} placeholder={t('Rechercher un service…','ابحث عن خدمة…',"Search for a service…")} value={query} onChange={e=>search(e.target.value)}/></label></div>
 <div className="filters">{site.labels.map((labels,k)=>{const Icon=categoriesIcons[k]||Layers
 return (!k||products.some(p=>p.category===k))&&<button key={k} aria-pressed={category===k} onClick={()=>filter(k)}>{category===k&&<motion.i layoutId="filter" transition={{type:'spring',damping:28,stiffness:340}}/>}<Icon/><span>{local(labels)}</span></button>})}</div>
 {offline&&<p role="alert">{t('Connexion indisponible. Aperçu du catalogue.','الاتصال غير متاح. هذه معاينة فقط.',"Connection unavailable. Showing catalogue preview.")}</p>}
 {catalogPending&&<div className="empty" role="status"><p>{t("Chargement des offres…","جارٍ تحميل العروض…","Loading offers…")}</p></div>}
 <motion.div layout className="grid"><AnimatePresence mode="popLayout" initial={false}>{(catalogPending?[]:active).map((p,i)=>{
 const saved=fav.includes(p.id),min=fromPrice(p)
 const benefits=(p.features?.[language]||[]).filter(Boolean).slice(0,3),durations=p.plans.filter(o=>o.enabled)
 return <motion.article key={p.id} layout className="cardSlot" initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} exit={{opacity:0,scale:.94}} transition={{duration:reduced?0:.26,delay:Math.min(i*.025,.12)}} onPointerMove={tilt} onPointerLeave={reset} onPointerCancel={reset}>
 <div className="product-card" data-category={p.category} style={{animationDelay:Math.min(i,4)*65+'ms'}}>
 <button className="product" onClick={()=>show(p)}><Cover art={p.art} image={p.image}/><div className="pc-body"><span className="card-category">{local(site.labels[p.category]||site.labels[0])}</span><h3 dir="auto">{p.name}</h3><p>{describe(p)}</p>
 {benefits.length>0&&<span className="card-benefits">{benefits.map((benefit,k)=><span key={k}><Check size={16}/><span>{benefit}</span></span>)}</span>}
 {durations.length>0&&<span className="card-durations"><small>{live?t('Durées proposées','المدد المقترحة',"Plan durations"):t('Durées indicatives','مدد الاشتراك المقترحة',"Proposed durations")}</small><span>{durations.map((o,i)=><span className="duration-chip" key={i}>{label(o)}</span>)}</span></span>}
 <div className="priceRow"><div>{min&&<small>{live?t('Dès','ابتداءً من',"From"):t('Prix indicatif dès','سعر تقديري ابتداءً من',"Indicative price from")} </small>}<strong dir={min?'ltr':'auto'}>{min?price(min):durations.length?price(null):t('Offres à venir','عروض قريباً',"Plans coming soon")}</strong></div><span className="offer-cta">{live&&min?t("Détails de l’offre","تفاصيل العرض","View offer"):t("Voir les détails","عرض التفاصيل","View details")}<ChevronRight/></span></div></div></button>
 <button className="save" aria-label={t('Favori ','المفضلة ',"Favourite ")+p.name} aria-pressed={saved} onClick={()=>toggle(p.id)}><motion.span key={+saved} initial={false} animate={{scale:saved&&!reduced?[1,1.36,1]:1}}><Heart fill={saved?'currentColor':'none'}/></motion.span></button>
 </div></motion.article>})}</AnimatePresence></motion.div>
 {!catalogPending&&!active.length&&<div className="empty"><Search/><p>{t('Aucune offre dans cette sélection.','لا توجد عروض لهذه الخيارات.',"No offers match your selection.")}</p><button className="btn" onClick={()=>{filter(0);search('');subset(false)}}>{t('Tout afficher','عرض الكل',"Show all")}</button></div>}
 </section>
 <section className="wrap how-to" aria-labelledby="how-title">
 <div className="how-heading"><h2 id="how-title">{t('Comment commander ?','كيف أطلب؟','How to order')}</h2><p>{t('Choisissez, vérifiez votre commande et suivez son statut au même endroit.','اختر عرضك وتحقق من الطلب وتابع حالته في مكان واحد.','Choose a plan, review your order and follow its status in one place.')}</p></div>
 <div className="how-grid">
 {[
 [t('Choisissez votre formule','اختر اشتراكك','Choose your plan'),t('Comparez les durées disponibles et ajoutez votre choix au panier.','قارن المدد المتاحة وأضف اختيارك إلى السلة.','Compare the available durations and add a plan to your cart.')],
 [t('Vérifiez votre commande','راجع الطلب','Review your order'),live?t('Suivez les instructions de paiement, puis envoyez la référence du transfert.','اتبع تعليمات الدفع ثم أرسل مرجع التحويل.','Follow the payment instructions and submit the transfer reference.'):t('Testez votre commande sans payer : la boutique est en aperçu.','جرّب طلبك دون دفع: المتجر في وضع المعاينة.','Try your order without paying while the store is in preview.')],
 [t('Suivez son statut','تابع حالة طلبك','Track its status'),t('Gardez votre code de suivi et retrouvez votre commande depuis le menu.','احتفظ برمز التتبع واعثر على طلبك من القائمة.','Keep your tracking code and find your order from the menu.')]
 ].map(([title,desc],i)=><article key={i}><span>0{i+1}</span><h3>{title}</h3><p>{desc}</p></article>)}
 </div></section> <section className="wrap faq" id="aide"><div><h2>{copy('help')}</h2>{link(social.whatsapp)&&<a className="btn outline" href={social.whatsapp}><Logo art="whatsapp"/>{t('Écrire sur WhatsApp','تواصل عبر واتساب',"Chat on WhatsApp")}</a>}</div>
 <div>{copy('conditions')&&<details><summary>{t('Conditions de vente','شروط البيع',"Terms of sale")}<Plus/></summary><p>{copy('conditions')}</p></details>}{faq.map(([q,a],i)=><details key={i}><summary>{q}<Plus/></summary><p>{a}</p></details>)}</div></section>
 <footer><div className="wrap bar"><Brand site={site}/>{socials}{copy('footer')&&<span>{copy('footer')}</span>}</div></footer>
 <dialog ref={modal} className={dialog==='product'?'offer-dialog':undefined} aria-labelledby={dialog==='product'?'offer-title':undefined} aria-label={dialog==='product'?undefined:site.name} onCancel={e=>{e.preventDefault();if(!busy)open('')}} onClick={e=>{if(e.target===modal.current&&!busy)open('')}}>
 <div className="sheet"><button aria-label={t('Fermer','إغلاق',"Close")} disabled={busy} className="close" onClick={()=>open('')}><X/></button>
 <motion.div key={dialog} className={dialog==='product'?'offer-frame':undefined} initial={{opacity:0,y:9}} animate={{opacity:1,y:0}} transition={{duration:.23}}>
 {dialog==='nav'&&<div className="drawer">{links}{socials}</div>}
 {dialog==='product'&&product&&<>
 <div className="offer-scroll">
 <div className="offer-head"><Cover art={product.art} image={product.image}/><div><span className="offer-eyebrow">{local(site.labels[product.category]||site.labels[0])}</span><h2 id="offer-title" tabIndex={-1}>{product.name}</h2><p>{describe(product)}</p></div></div>
 <div className="pad offer-body offer-columns">
 <section className="offer-selection" aria-labelledby="offer-plan-title"><h3 id="offer-plan-title">{t('Choisissez votre durée','اختر مدة الاشتراك',"Choose your duration")}</h3>
 {proposal?<div className="plans offer-plans" role="group" aria-labelledby="offer-plan-title">{product.plans.map((o,i)=>o.enabled&&<button type="button" aria-pressed={plan===i} key={i} disabled={busy} onClick={()=>select(i)}><span>{label(o)}</span><b dir={o.price?'ltr':'auto'}>{o.price?price(o.price):unavailablePlan}</b><i aria-hidden="true">{i===plan&&<Check/>}</i></button>)}</div>:<p>{t('Les formules seront publiées après confirmation.','سننشر العروض بعد التأكيد.',"Plans will be published once confirmed.")}</p>}
 </section>
 {proposal&&<section className="offer-checkout" aria-labelledby="offer-payment-title"><h3 id="offer-payment-title" tabIndex={-1}>{t('Paiement et livraison','الدفع والتسليم',"Payment and delivery")}</h3>
 {live?proposal.price&&methods.length?paymentForm(proposal.price,true):<p className="hint">{t('Cette formule n’est pas encore disponible à la commande.','هذا العرض غير متاح للطلب بعد.',"This plan is not available to order yet.")}</p>:<div className="offer-preview"><p className="hint">{t('Aperçu sans paiement. Vous pouvez tester le parcours de commande sans transmettre de données.','معاينة دون دفع. يمكنك تجربة الطلب دون إرسال بيانات.',"Preview only. Test the order flow without paying or submitting personal data.")}</p><div className="preview-payment"><strong>{t('Paiement désactivé','الدفع غير مفعل',"Payments disabled")}</strong><span>{t('Les modes de paiement seront affichés à l’ouverture.','ستظهر طرق الدفع عند افتتاح المتجر.',"Payment methods will appear when the store opens.")}</span></div></div>}
 </section>}
 {product.features?.[language]?.length?<section className="offer-benefits" aria-labelledby="offer-benefits-title"><h3 id="offer-benefits-title">{t('Avantages inclus','المزايا',"Plan benefits")}</h3><ul className="product-benefits">{product.features[language].filter(Boolean).map((benefit,i)=><li key={i}><CheckCircle2 size={17} aria-hidden="true"/><span>{benefit}</span></li>)}</ul><p className="feature-disclaimer">{t("Fonctionnalités disponibles selon la formule et l’éligibilité du compte.","الميزات المتاحة حسب العرض وأهلية الحساب.","Features depend on your plan and account eligibility.")}</p></section>:null}
 {link(social.whatsapp)&&<a className="plain offer-help" href={social.whatsapp+'?text='+encodeURIComponent(t('Bonjour '+site.name+', je voudrais des renseignements sur ','أريد معلومات عن ','Hello '+site.name+', I would like information about ')+product.name)}><Logo art="whatsapp"/>{t('Poser une question','استفسر عن العرض',"Ask a question")}</a>}
 </div></div>
 {proposal&&<div className="offer-actions offer-footer" role="group" aria-label={t('Récapitulatif de l’offre','ملخص العرض',"Offer summary")}><div aria-live="polite"><small>{live?t('Total','المجموع',"Total"):t('Prix indicatif','سعر تقديري',"Indicative price")}</small><strong dir={proposal.price?'ltr':'auto'}>{proposal.price?price(proposal.price):unavailablePlan}</strong></div><div className="offer-buttons">
 {!live&&<button type="button" className="btn" disabled={busy} onClick={()=>place(new FormData(),true)}>{t('Simuler la commande','تجربة الطلب',"Simulate order")}</button>}
 {live&&!!proposal.price&&methods.length>0&&<button type="button" className="btn" disabled={busy} onClick={()=>{const heading=modal.current?.querySelector<HTMLElement>('#offer-payment-title');heading?.focus({preventScroll:true});heading?.scrollIntoView({block:'start',behavior:reduced?'auto':'smooth'})}}>{t('Voir le paiement','عرض الدفع',"Review payment")}</button>}
 <button type="button" className="btn outline" disabled={busy||(live&&!proposal.price)} onClick={add}><ShoppingBag/>{live?t('Ajouter au panier','أضف إلى السلة',"Add to cart"):t('Ajouter au panier test','أضف إلى سلة التجربة',"Add to test cart")}</button></div></div>}
 </>}
 {dialog==='bag'&&<div className="pad"><h2>{live?t('Mon panier','سلة المشتريات',"My cart"):t('Panier test','سلة التجربة',"Test cart")}</h2>
 {bag.length>cart.length&&<p>{t('Les offres modifiées ou retirées sont exclues.','تم استبعاد العروض المتغيرة أو المحذوفة.',"Changed or removed offers have been excluded.")}</p>}
 {cart.map(({p,o,line})=><div className="line" key={p.id+':'+line.plan}><div><b>{p.name}</b><small>{label(o)}</small></div><strong>{price(o.price)}</strong><button aria-label={t('Retirer ','حذف ',"Remove ")+p.name} onClick={()=>update(cart.filter(x=>x.line!==line).map(x=>x.line))}><Trash2/></button></div>)}
 {cart.length?<><div className="total">{live?t("Total","المجموع","Total"):t("Total indicatif","المجموع التقديري","Indicative total")} <b>{price(complete?total:null)}</b></div>
 {!live&&<p className="hint">{t('Essai sur cet appareil. Aucun paiement ni livraison.','تجربة على هذا الجهاز دون دفع أو تسليم.',"Local simulation. No payment or delivery.")}</p>}
 <button disabled={busy||(live&&(!complete||!methods.length))} className="btn full" onClick={()=>{if(live){pay(methods[0].name);open('pay')}else place(new FormData())}}>{live?t('Passer au paiement','الدفع',"Continue to payment"):t('Simuler la commande','تجربة الطلب',"Simulate order")}</button></>:<p>{t('Votre panier est vide.','سلتك فارغة.',"Your cart is empty.")}</p>}
 <button className="plain" onClick={()=>open('')}>{t('Continuer mes achats','متابعة التسوق',"Continue shopping")}</button></div>}
 {dialog==='pay'&&live&&<div className="pad"><h2>{t('Paiement','الدفع',"Payment")}</h2><p>{t('Total à régler','المبلغ الإجمالي',"Amount due")} <b>{money(total)}</b></p>{paymentForm(total)}</div>}
 {dialog==='success'&&order&&<div className="pad receipt"><CheckCircle2/><h2>{order.code.startsWith('TEST-')?t('Essai enregistré','تمت التجربة',"Simulation saved"):t('Commande reçue','تم استلام الطلب',"Order received")}</h2>
 <p>{t('Gardez ce code pour le suivi.','احتفظ بهذا الرمز لتتبع الطلب.',"Keep this code to track your order.")}</p><button className="copy" onClick={async()=>{try{await navigator.clipboard.writeText(order.code);message(t('Code copié','تم النسخ',"Code copied"))}catch{message(t('Copiez ce numéro','انسخ الرمز',"Copy this code"))}}}>{order.code}<Copy/></button><button className="btn full" onClick={()=>open('track')}>{t('Suivre ma commande','تتبع طلبي',"Track my order")}</button></div>}
 {dialog==='track'&&<div className="pad"><h2>{t('Suivi de commande','تتبع الطلب',"Order tracking")}</h2><form onSubmit={e=>{e.preventDefault();track()}}><label>{t('Code de commande','رمز الطلب',"Order code")}<input dir="ltr" required maxLength={50} value={code} onChange={e=>{setCode(e.target.value);setOrder(null)}}/></label><button className="btn full" disabled={busy}>{t('Vérifier','تحقق',"Check")}</button></form>
 {order&&<div className="hint"><b>{order.code.startsWith('TEST-')?t('Simulation','تجريبي',"Simulation"):local(steps[order.status])}</b>{order.products.map((x,i)=><div className="line" key={i}><div>{x.name}<small>{language==='en'?englishDuration(x.label):x.label}</small></div>{price(x.price)}</div>)}</div>}</div>}
 </motion.div></div>{notice&&<div className="toast" role="status">{notice}</div>}</dialog>
 {notice&&!dialog&&<div className="toast" role="status">{notice}</div>}
 </main></MotionConfig>
}
