import {createClient} from '@supabase/supabase-js'
import {supaUrl,publishable} from '../../../lib/catalog'
import {json} from '../../../lib/server'
import {telegramConfigured,testTelegram} from '../../../lib/telegram'

// The same owner-only RLS predicate used by the dashboard gates this route.
// Never use the store's server access header to authorize a customer.
async function owner(req:Request){
 if(req.headers.get('sec-fetch-site')==='cross-site'||!supaUrl||!publishable)return false
 const auth=req.headers.get('authorization')
 if(!auth?.startsWith('Bearer ')||auth.length>8192)return false
 const token=auth.slice(7)
 if(!token)return false
 try{
  const db=createClient(supaUrl,publishable,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},global:{headers:{Authorization:auth},fetch:(url,init)=>fetch(url,{...init,cache:'no-store'})}})
  const {data:{user},error}=await db.auth.getUser(token)
  if(error||!user)return false
  const check=await db.from('dz_store').select('id').eq('id',1).maybeSingle()
  return !check.error&&check.data?.id===1
 }catch{return false}
}
export async function GET(req:Request){
 if(!await owner(req))return json({error:'Access denied'},403)
 return json({configured:telegramConfigured()})
}
export async function POST(req:Request){
 if(!await owner(req))return json({error:'Access denied'},403)
 const result=await testTelegram()
 return json({result},result==='sent'?200:result==='not_configured'?409:502)
}
