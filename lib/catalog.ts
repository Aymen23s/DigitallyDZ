import {productCopy,englishDuration,type Language} from './product-copy'
export type Plan={uid?:string,label:string,ar:string,en?:string,price:number|null,enabled:boolean}
export type Product={image?:string,featured?:boolean,id:string,name:string,art:string,category:number,fr:string,ar:string,en?:string,features?:Record<Language,string[]>,plans:Plan[],visible:boolean}
export type Payment={receiptRequired?:boolean,name:string,details:string,enabled:boolean}
export type Store={site?:Site,products:Product[],methods:Payment[],open:boolean}
export type Order={has_receipt?:boolean,code:string,created_at:string,products:{name:string,label:string,price:number}[],total:number,customer:string,method:string,reference:string,status:number}
export const categories=[['Tout','الكل','All'],['Streaming','المشاهدة','Streaming'],['Intelligence artificielle','الذكاء الاصطناعي','Artificial intelligence'],['Création','التصميم','Creative tools'],['Réseaux sociaux','التواصل','Social media'],['Autres','أخرى','Other']]
export const steps=[['À vérifier','قيد المراجعة','Awaiting verification'],['Paiement vérifié','تم الدفع','Payment verified'],['Livrée','تم التسليم','Delivered'],['Refusée','مرفوض','Declined']]
export const social={whatsapp:'https://wa.me/213555456699',telegram:'https://t.me/digitallydz',facebook:'https://www.facebook.com/DIGITIXDZ',tiktok:'https://www.tiktok.com/@digitallydz'}
export const money=(n:number)=>n.toLocaleString('fr-FR')+' DA'
function item(art:string,name:string,category:number,fr:string,ar:string,months:number[]):Product{
 return {id:art,art,name,category,fr,ar,visible:true,plans:months.map(n=>({label:n+' mois',ar:n===1?'شهر واحد':n===12?'سنة واحدة':n+' أشهر',price:null,enabled:true}))}
}
export const defaults:Store={products:[
 item('netflix','Netflix',1,'Films, séries et documentaires','أفلام ومسلسلات ووثائقيات',[1,3,6,12]),
 item('shahid','Shahid',1,'Séries et productions arabes','مسلسلات وإنتاجات عربية',[1,3,12]),
 item('prime','Amazon Prime Video',1,'Cinéma et séries originales','أفلام ومسلسلات أصلية',[1,6]),
 item('chatgpt','ChatGPT',2,'Rédaction, code et recherche','الكتابة والبرمجة والبحث',[1]),
 item('gemini','Gemini',2,'Assistant IA de Google','مساعد جوجل الذكي',[1,12]),
 item('canva','Canva',3,'Visuels et présentations','تصاميم وعروض تقديمية',[1,12]),
 item('capcut','CapCut',3,'Montage vidéo et sous-titres','مونتاج الفيديو والترجمة',[1,12]),
 item('snapchat','Snapchat Plus',4,'Personnalisation de Snapchat','تخصيص تجربة سناب شات',[1,6,12]),
 item('instagram','Instagram Plus',4,'Contenu de l’offre à préciser','تفاصيل العرض قيد التحديد',[]),
 item('facebook','Facebook Plus',4,'Contenu de l’offre à préciser','تفاصيل العرض قيد التحديد',[]),
 item('telegram','Telegram Premium',4,'Fonctions premium de messagerie','ميزات المراسلة المتقدمة',[3,6,12])
],methods:[{name:'BaridiMob',details:'',enabled:false},{name:'CCP',details:'',enabled:false}],open:false}
export function fromPrice(p:Product){
 const prices=p.plans.filter(x=>x.enabled&&x.price&&x.price>0).map(x=>x.price!)
 return prices.length?Math.min(...prices):null
}
export const supaUrl=process.env.NEXT_PUBLIC_SUPABASE_URL
export const publishable=process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
export const ready=Boolean(supaUrl&&publishable)
export const sales=process.env.NEXT_PUBLIC_ALLOW_SALES==='true'

export const texts = {
  badge:['Boutique numérique algérienne','متجر رقمي جزائري','Algerian digital store'],
  heading:['Vos abonnements','كل اشتراكاتك','Your subscriptions'],
  accent:['au même endroit.','في مكان واحد.','all in one place.'],
  intro:['Streaming, IA, création et réseaux sociaux. Choisissez votre formule en dinars algériens.','مشاهدة، ذكاء اصطناعي، تصميم وشبكات اجتماعية. اختر عرضك بالدينار الجزائري.','Streaming, AI, creative tools and social media. Choose your plan in Algerian dinars.'],
  button:['Explorer le catalogue','تصفّح العروض','Explore the catalogue'],
  catalog:['Les abonnements','الاشتراكات','Subscriptions'],
  help:['Une question ?','لديك سؤال؟','Need help?'],
  notice:['','',''],
  footer:['','',''],
  conditions:['','','']
}
export const settings = {
  name:'Digitally DZ', logo:'', accent:'#9af6bd', background:'#05281f',
  font:'Fraunces', rounding:24, rotation:1.2, language:'fr',
  links:{...social}, labels:categories.map(row=>row.slice()),
  text:texts, faq:[] as {q:string[],a:string[]}[], standardFaq:true
}
export type Site = typeof settings
export const highlighted=['netflix','chatgpt','prime','canva','snapchat','telegram']
export function hydrate(source:Store){
  const site=structuredClone(settings),saved=source.site
  const triple=(value?:string[],fallback?:string[])=>{
   if(!value)return [...(fallback||['','',''])]
   return [value[0]||'',value[1]||'',value[2]??(value[0]===fallback?.[0]&&value[1]===fallback?.[1]?fallback?.[2]||'':'')]
  }
  const base=structuredClone(site.text)
  for(const k of Object.keys(base) as (keyof typeof base)[])base[k]=triple(saved?.text?.[k],site.text[k])
  const products=source.products.map(p=>{
   const initial=defaults.products.find(v=>v.id===p.id),copy=productCopy[p.id]
   // Upgrade the known starter copy, never overwrite a merchant's edited text.
   const fr=copy&&p.fr===initial?.fr?copy.fr:p.fr
   const ar=copy&&p.ar===initial?.ar?copy.ar:p.ar
   return {...p,fr,ar,en:p.en??(copy&&p.fr===initial?.fr?copy.en:''),features:structuredClone(p.features??copy?.features??{fr:[],ar:[],en:[]}),plans:p.plans.map(o=>({...o,en:o.en??englishDuration(o.label)}))}
  })
  return {...source,products,site:{...site,...saved,rotation:saved?.rotation===5.5||saved?.rotation===0?1.2:(saved?.rotation??site.rotation),text:base,labels:(saved?.labels||site.labels).map((v,i)=>triple(v,site.labels[i])),faq:(saved?.faq||site.faq).map(v=>({q:triple(v.q),a:triple(v.a)})),links:{...site.links,...saved?.links}}}
}
export function link(value?:string){
  if(!value)return ''
  try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}
  return ''
}
export function imageUrl(value?:string){
  return value?.match(/^data:image\/(webp|png|jpeg);base64,[a-z0-9+/=]+$/i)?value:link(value)
}
