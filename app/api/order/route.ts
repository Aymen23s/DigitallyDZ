import {backend,catalog,json} from '../../../lib/server'
import {randomBytes} from 'node:crypto'
import {receiptLimit,receiptSide} from '../../../lib/receipt'
import sharp from 'sharp'
import {notifyOrder} from '../../../lib/telegram'

async function readOrder(req:Request){
 const max=receiptLimit+48000
 if(!req.body||Number(req.headers.get('content-length'))>max)return null
 const reader=req.body.getReader(),chunks:Uint8Array[]=[]
 let size=0
 while(true){
  const {done,value}=await reader.read()
  if(done)break
  if((size+=value.byteLength)>max){await reader.cancel();return null}
  chunks.push(value)
 }
 const raw=Buffer.concat(chunks).toString('utf8')
 const value=JSON.parse(raw)
 if(!value||typeof value!=='object'||Array.isArray(value))throw Error()
 if(raw.length-(typeof value.receipt==='string'?value.receipt.length:0)>12000)return null
 return value
}

async function normalizeReceipt(value:unknown){
 if(typeof value!=='string'||value.length>receiptLimit||!value.startsWith('/9j/')||/[^a-zA-Z0-9+/=]/.test(value))return null
 try{
  const bytes=Buffer.from(value,'base64')
  if(bytes.toString('base64')!==value)return null
  const img=sharp(bytes,{limitInputPixels:receiptSide**2,failOn:'warning'})
  const {format,width,height}=await img.metadata()
  if(format!=='jpeg'||width>receiptSide||height>receiptSide)return null
  const jpeg=await img.autoOrient().jpeg({quality:82,mozjpeg:true}).toBuffer()
  return jpeg.length<=receiptLimit*3/4?jpeg.toString('base64'):null
 }catch{return null}
}

export async function POST(req:Request){
 const fail=(status=400)=>json({error:'Order unavailable'},status)
 if(req.headers.get('sec-fetch-site')==='cross-site'||req.headers.get('content-type')!=='application/json')return fail()
 try{
 const v=await readOrder(req)
 if(!v)return fail(413)
 if('code' in v){
 if(typeof v.code!=='string'||!(/^[A-F0-9]{24}$/).test(v.code))return fail(404)
 const {data,error}=await backend(v.code).from('dz_orders').select('code,created_at,products,total,status').eq('code',v.code).single()
 return error||!data?fail(404):json({code:data.code,created_at:data.created_at,status:data.status,total:data.total,products:data.products.map((p:{name:string,label:string,price:number})=>({name:p.name,label:p.label,price:p.price}))})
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
  if(!Number.isSafeInteger(total))return fail(409)
 }
 const receipt_jpeg=v.receipt===undefined?null:await normalizeReceipt(v.receipt)
 if(!receipt_jpeg&&(method.receiptRequired||v.receipt!==undefined))return fail(422)
 const code=randomBytes(12).toString('hex').toUpperCase()
 const {error}=await backend().from('dz_orders').insert({code,receipt_jpeg,products,total,method:method.name,customer:v.email.trim(),reference:v.reference.trim()})
 if(error)return fail(409)
 // A Telegram error must never undo a saved order or cause a customer retry.
 const notified=await notifyOrder(total,products.length)
 if(notified==='failed')console.warn('Digitally DZ: Telegram order notification not confirmed')
 return json({code,total,products,status:0},201)
 }catch{return fail()}
}
