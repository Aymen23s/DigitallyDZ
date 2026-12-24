import {useEffect,useState} from 'react'
import {ChevronLeft,ChevronRight,Plus,RotateCcw,Trash2} from 'lucide-react'
import type {SupabaseClient} from '@supabase/supabase-js'
import {money,type Plan,type Product} from '../../lib/catalog'

export type Costs=Record<string,number>
type Balance={orders:number,revenue:number,missing:number,cost:number,expenses:number,net:number|null}
type Expense={id:string,title:string,amount:number,day:string}
type Sale={code:string,total:number,purchase_dzd:number|null,paid_at:string,products:{name:string,label:string}[]}
const limit=999999999
const size=10
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Africa/Algiers'}).format(new Date())
function bounds(month:string){
 if(!month)return [null,null]
 const [year,m]=month.split('-').map(Number)
 return [month+'-01',new Date(Date.UTC(year,m,1)).toISOString().slice(0,10)]
}
export function assignIds(products:Product[]){
 for(const product of products)for(const plan of product.plans)plan.uid??=crypto.randomUUID()
}
export function retainedCosts(products:Product[],costs:Costs){
 const next:Costs={}
 for(const product of products)for(const plan of product.plans){
  if(plan.uid&&Object.hasOwn(costs,plan.uid))next[plan.uid]=costs[plan.uid]
 }
 return next
}
export function Pricing({plan,costs,edit}:{plan:Plan,costs:Costs,edit:()=>void}){
 const cost=plan.uid?costs[plan.uid]:undefined
 const margin=plan.price&&cost!==undefined?plan.price-cost:null
 return <div className="buy">
  <label>Vente (DA)<input type="number" inputMode="numeric" min="1" step="1" placeholder="—" value={plan.price??''} onChange={e=>{plan.price=e.target.value===''?null:Number(e.target.value);edit()}}/></label>
  <label>Achat privé (DA)<input type="number" inputMode="numeric" min="0" step="1" max={limit} placeholder="—" value={cost??''} onChange={e=>{
    const id=plan.uid??=crypto.randomUUID()
    if(e.target.value==='')delete costs[id]
    else costs[id]=Number(e.target.value)
    edit()
  }}/></label>
  <div><small>Marge brute</small><b className={margin!==null&&margin<0?'red':''}>{margin===null?'—':money(margin)}</b>
  {margin!==null&&plan.price!==null&&<small>{(100*margin/plan.price).toLocaleString('fr-FR',{maximumFractionDigits:1})} %</small>}</div>
 </div>
}
function SaleCost({sale,correct}:{sale:Sale,correct:(cost:number)=>void}){
 const [amount,set]=useState(sale.purchase_dzd?.toString()??'')
 return <details>
 <summary><div>{sale.products.map(p=>p.name+' · '+p.label).join(', ')}
 <small>{new Date(sale.paid_at).toLocaleDateString('fr-DZ',{timeZone:'Africa/Algiers'})} · {money(sale.total)} · {sale.purchase_dzd===null?'Achat à préciser':'Marge '+money(sale.total-sale.purchase_dzd)}</small></div><Plus/></summary>
 <small>{sale.code}</small>
 <form className="spread" onSubmit={e=>{e.preventDefault();correct(Number(amount))}}>
 <label>Achat total de cette commande (DA)<input required type="number" inputMode="numeric" min="0" step="1" max={limit*30} value={amount} onChange={e=>set(e.target.value)}/></label>
 <button className="btn" disabled={amount===''||Number(amount)===sale.purchase_dzd}>Enregistrer le coût</button></form>
 </details>
}
export function Finance({db,products,costs,edit,dirty}:{db:SupabaseClient,products:Product[],costs:Costs,edit:()=>void,dirty:boolean}){
 const [month,period]=useState(''),[page,turn]=useState(0),[sales,view]=useState(true),[refresh,reload]=useState(0)
 const [balance,report]=useState<Balance|null>(null),[expenses,list]=useState<Expense[]>([]),[payments,show]=useState<Sale[]>([])
 const [message,note]=useState(''),[busy,wait]=useState(false),[loading,spin]=useState(true)
 const [from,until]=bounds(month)
 const [day,date]=useState(today),[title,label]=useState(''),[amount,value]=useState('')
 useEffect(()=>{
  let active=true
  spin(true);report(null);list([]);show([])
  async function read(){
   const summary=db.rpc('dz_balance',{start_day:from,end_day:until})
   let orders=db.from('dz_orders').select('code,total,paid_at,products,purchase_dzd').in('status',[1,2]).order('paid_at',{ascending:false}).order('code')
   let charges=db.from('dz_expenses').select('id,title,amount,day').order('day',{ascending:false}).order('created_at',{ascending:false}).order('id')
   if(from&&until){
    orders=orders.gte('paid_at',from+'T00:00:00+01:00').lt('paid_at',until+'T00:00:00+01:00')
    charges=charges.gte('day',from).lt('day',until)
   }
   const [s,r]=await Promise.all([summary,(sales?orders:charges).range(page*size,page*size+size)])
   if(!active)return
   if(s.error||r.error||!s.data)throw Error()
   report(s.data as Balance)
   if(sales)show(r.data as Sale[]);else list(r.data as Expense[])
  }
  read().catch(()=>{if(active)note('Lecture impossible. Actualisez ou reconnectez-vous.')}).finally(()=>{if(active)spin(false)})
  return()=>{active=false}
 },[db,from,until,sales,page,refresh])
 function reset(){turn(0);note('');reload(r=>r+1)}
 async function change(run:()=>PromiseLike<{error:unknown,data:unknown}>,ok:string,after?:()=>void){
  if(busy)return
  wait(true);note('')
  try{
   const result=await run()
   if(result.error||!result.data)throw Error()
   after?.();reload(r=>r+1);note(ok)
  }catch{note('Échec de la mise à jour. Actualisez avant de réessayer.')}
  finally{wait(false)}
 }
 const count=sales?payments.length:expenses.length
 return <section className="finance">
 <div className="spread"><h2>Finances</h2><button aria-label="Actualiser les finances" onClick={reset}><RotateCcw/>Actualiser</button></div>
 <div className="period">
 <button aria-pressed={!month} onClick={()=>{period('');reset()}}>Tout</button>
 <button aria-pressed={month===today().slice(0,7)} onClick={()=>{period(today().slice(0,7));reset()}}>Ce mois</button>
 <input aria-label="Mois" type="month" max={today().slice(0,7)} value={month} onChange={e=>{period(e.target.value);reset()}}/>
 </div>
 {balance&&<><div className="metrics">
 {([['Encaissé',balance.revenue],['Achats',balance.missing?null:balance.cost],['Autres frais',balance.expenses],['Bénéfice net',balance.net]] as const).map(([k,v])=>
 <section key={k}>{k}<strong className={v!==null&&v<0?'red':''}>{v===null?'—':money(v)}</strong></section>)}
 </div>
 <p>{balance.orders} commande(s) payée(s) · Date de validation en Algérie. Les essais et commandes en attente sont exclus.</p>
 {balance.missing>0&&<p className="hint">{balance.missing} commande(s) sans coût. Complétez les achats dans « Ventes » pour calculer le bénéfice.</p>}
 </>}
 <p role="status">{loading?'Actualisation…':message}</p>
 <details className="rates"><summary>Prix et coûts par formule<Plus/></summary>
 <p>Le prix de vente est public. Vous seul voyez les achats et les marges. Enregistrez les tarifs avec le bouton en bas de page.</p>
 {products.map(p=><details key={p.id}><summary>{p.name}<Plus/></summary>
 {!p.plans.length&&<p>Ajoutez une formule dans Produits.</p>}
 {p.plans.map((plan,i)=><div key={i} className="rate"><strong>{plan.label}</strong><Pricing plan={plan} costs={costs} edit={edit}/></div>)}
 </details>)}
 </details>
 {dirty&&<p className="hint">Les changements de tarifs ne modifient pas les ventes déjà validées.</p>}
 <fieldset disabled={busy||loading}>
 <div className="period"><button aria-pressed={sales} onClick={()=>{view(true);reset()}}>Ventes</button><button aria-pressed={!sales} onClick={()=>{view(false);reset()}}>Dépenses</button></div>
 {sales?<>
 <p>Les coûts sont enregistrés à la validation du paiement. Corrigez ici le coût réel d’une commande si nécessaire.</p>
 {payments.slice(0,size).map(s=><SaleCost key={s.code} sale={s} correct={cost=>{
   if(!confirm('Enregistrer cet achat de '+money(cost)+' pour cette commande ?'))return
   let q=db.from('dz_orders').update({purchase_dzd:cost}).eq('code',s.code).in('status',[1,2])
   q=s.purchase_dzd===null?q.is('purchase_dzd',null):q.eq('purchase_dzd',s.purchase_dzd)
   change(()=>q.select('code').single(),'Coût mis à jour.')
 }}/>)}
 </>:<>
 <form className="payCard" onSubmit={e=>{
  e.preventDefault()
  if(!title.trim()){note('Précisez le motif.');return}
  change(()=>db.from('dz_expenses').insert({title:title.trim(),amount:Number(amount),day}).select('id').single(),'Dépense enregistrée.',()=>{
   label('');value('');turn(0);if(month&&day.slice(0,7)!==month)period(day.slice(0,7))
  })
 }}>
 <h3>Nouvelle dépense</h3><p>Publicité, commissions, hébergement… Les achats de formules sont déjà déduits.</p>
 <div className="fields"><label>Motif<input required maxLength={100} value={title} onChange={e=>label(e.target.value)}/></label>
 <label>Montant (DA)<input required min={1} max={limit} type="number" inputMode="numeric" value={amount} onChange={e=>value(e.target.value)}/></label>
 <label>Date<input required type="date" max={today()} value={day} onChange={e=>date(e.target.value)}/></label></div>
 <button type="submit" className="btn"><Plus/>Enregistrer la dépense</button></form>
 {expenses.slice(0,size).map(item=><div className="line" key={item.id}><div>{item.title}<small>{item.day}</small></div><strong>{money(item.amount)}</strong>
 <button aria-label={'Supprimer '+item.title} onClick={()=>{if(confirm('Supprimer « '+item.title+' » de '+money(item.amount)+' ?'))change(()=>db.from('dz_expenses').delete().eq('id',item.id).select('id').single(),'Dépense supprimée.',()=>{if(page&&count===1)turn(page-1)})}}><Trash2/></button></div>)}
 </>}
 {!loading&&balance&&!count&&<p className="hint">Aucune {sales?'vente':'dépense'} sur cette période.</p>}
 {(page>0||count>size)&&<div className="spread"><button disabled={!page} onClick={()=>turn(page-1)}><ChevronLeft/>Précédent</button>{page+1}<button disabled={count<=size} onClick={()=>turn(page+1)}>Suivant<ChevronRight/></button></div>}
 </fieldset>
 </section>
}
