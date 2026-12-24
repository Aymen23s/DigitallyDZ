import {createClient} from '@supabase/supabase-js'
import {supaUrl,publishable} from '../../../lib/catalog'
import {json} from '../../../lib/server'
import {telegramTokenConfigured,telegramEnvChatConfigured,findPrivateChat,testTelegram} from '../../../lib/telegram'

async function owner(req:Request){
 if(req.headers.get('sec-fetch-site')==='cross-site'||!supaUrl||!publishable)return null
 const auth=req.headers.get('authorization')
 if(!auth?.startsWith('Bearer ')||auth.length>8192)return null
 const token=auth.slice(7)
 if(!token)return null
 try{
  const db=createClient(supaUrl,publishable,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},global:{headers:{Authorization:auth},fetch:(url,init)=>fetch(url,{...init,cache:'no-store'})}})
  const {data:{user},error}=await db.auth.getUser(token)
  if(error||!user)return null
  const check=await db.from('dz_store').select('id').eq('id',1).maybeSingle()
  return !check.error&&check.data?.id===1?db:null
 }catch{return null}
}
export async function GET(req:Request){
 const db=await owner(req)
 if(!db)return json({error:'Access denied'},403)
 const env=telegramEnvChatConfigured()
 const {data,error}=await db.from('dz_telegram_settings').select('chat_id').eq('id',1).maybeSingle()
 if(error)return json({error:'Configuration unavailable'},503)
 const token=telegramTokenConfigured()
 return json({configured:token&&(env||!!data?.chat_id)&&process.env.VERCEL_ENV!=='preview',tokenConfigured:token,paired:!!data?.chat_id,envChat:env})
}
export async function POST(req:Request){
 const db=await owner(req)
 if(!db)return json({error:'Access denied'},403)
 if(process.env.VERCEL_ENV==='preview')return json({result:'not_configured'},409)
 // A fixed test and an exact, short pairing code only. No arbitrary message or chat ID.
 let body:{action?:string,code?:string}
 try{
  const raw=await req.text()
  if(raw.length>256)return json({error:'Invalid request'},400)
  body=raw?JSON.parse(raw):{action:'test'}
  if(!body||typeof body!=='object')throw Error()
 }catch{return json({error:'Invalid request'},400)}
 if(body.action==='pair'){
  if(telegramEnvChatConfigured())return json({result:'env_configured'},409)
  const result=await findPrivateChat(body.code||'')
  if(result.result!=='found')return json({result:result.result},result.result==='not_found'?404:409)
  const {data,error}=await db.from('dz_telegram_settings').update({chat_id:result.chat,paired_at:new Date().toISOString()}).eq('id',1).select('id')
  return error||!data?.length?json({result:'failed'},502):json({result:'paired'})
 }
 if(body.action==='disconnect'){
  if(telegramEnvChatConfigured())return json({result:'env_configured'},409)
  const {data,error}=await db.from('dz_telegram_settings').update({chat_id:null,paired_at:null}).eq('id',1).select('id')
  return error||!data?.length?json({result:'failed'},502):json({result:'disconnected'})
 }
 if(body.action!=='test')return json({error:'Invalid request'},400)
 const result=await testTelegram()
 return json({result},result==='sent'?200:result==='not_configured'?409:502)
}
