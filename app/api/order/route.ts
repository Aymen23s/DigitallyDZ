import {backend,catalog,json} from '../../../lib/server'
import {randomBytes} from 'node:crypto'
export async function POST(req:Request){
 const fail=(status=400)=>json({error:'Order unavailable'},status)
 if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('content-type')!=='application/json')return fail()
 try{
 const raw=await req.text()
 if(raw.length>12000)return fail(413)
 const v=JSON.parse(raw)
 if('code' in v){
 if(typeof v.code!=='string'||!(/^[A-F0-9]{24}$/).test(v.code))return fail(404)
 const {data,error}=await backend(v.code).from('dz_orders').select('code,created_at,products,total,status').eq('code',v.code).single()
 return error||!data?fail(404):json({...data,products:data.products.map((p:{name:string,label:string,price:number})=>({name:p.name,label:p.label,price:p.price}))})
 }
 const store=await catalog()
 if(!store.open)return fail(403)
 const method=store.methods.find(x=>x.name===v.method)
 if(!method||!Array.isArray(v.lines)||!v.lines.length||v.lines.length>30||typeof v.email!=='string'||v.email.length>200||!/^\S+@\S+\.\S+$/.test(v.email)||typeof v.reference!=='string'||v.reference.trim().length<3||v.reference.length>90)return fail()
 const products=[],seen=new Set()
 let total=0
 for(const l of v.lines){
  const p=store.products.find(x=>x.id===l.id)
  const plan=p?.plans[l.plan],key=JSON.stringify([l.id,l.plan])
  if(!p||!Number.isInteger(l.plan)||!plan?.enabled||!plan.price||!Number.isSafeInteger(plan.price)||plan.price<1||plan.price!==l.price||plan.label!==l.label||seen.has(key))return fail(409)
  seen.add(key);products.push({planId:plan.uid,name:p.name,label:plan.label,price:plan.price});total+=plan.price
 }
 const code=randomBytes(12).toString('hex').toUpperCase()
 const {error}=await backend().from('dz_orders').insert({code,products,total,method:method.name,customer:v.email.trim(),reference:v.reference.trim()})
 return error?fail(409):json({code,total,products,status:0},201)
 }catch{return fail()}
}
