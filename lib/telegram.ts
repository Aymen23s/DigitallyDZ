import {backend} from './server'
// Server-only. No customer details, receipts or tracking codes leave the store.
type Result='sent'|'failed'|'not_configured'
const validChat=(value:unknown):value is string=>typeof value==='string'&&/^[1-9]\d{0,15}$/.test(value)
function token(){
 const value=(process.env.DZ_TELEGRAM_BOT_TOKEN||process.env.Digitally_TOKEN)?.trim()
 return value&&/^\d+:[A-Za-z0-9_-]{20,}$/.test(value)?value:null
}
const envChat=()=>process.env.DZ_TELEGRAM_CHAT_ID?.trim()
export const telegramTokenConfigured=()=>!!token()
export const telegramEnvChatConfigured=()=>validChat(envChat())
export const telegramConfigured=()=>!!token()&&telegramEnvChatConfigured()
async function resolveChat(){
 const env=envChat()
 if(env)return validChat(env)?env:null
 try{
  const {data,error}=await backend().from('dz_telegram_settings').select('chat_id').eq('id',1).maybeSingle()
  return !error&&validChat(data?.chat_id)?data.chat_id:null
 }catch{return null}
}
async function telegramCall<T>(method:'sendMessage'|'getUpdates',body:unknown):Promise<T|null>{
 const credentials=token()
 if(!credentials)return null
 try{
  const response=await fetch('https://api.telegram.org/bot'+credentials+'/'+method,{
   method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),
   cache:'no-store',signal:AbortSignal.timeout(3500)
  })
  if(!response.ok)return null
  const data=await response.json()
  return data?.ok===true?(data.result??true) as T:null
 }catch{return null}
}
async function send(text:string):Promise<Result>{
 if(!token()||process.env.VERCEL_ENV==='preview')return 'not_configured'
 const chat=await resolveChat()
 if(!chat)return 'not_configured'
 const response=await telegramCall('sendMessage',{chat_id:chat,text,link_preview_options:{is_disabled:true}})
 return response?'sent':'failed'
}
type Update={message?:{text?:string,date?:number,chat?:{id?:number,type?:string},from?:{id?:number,is_bot?:boolean}}}
export async function findPrivateChat(code:string):Promise<{result:'found',chat:string}|{result:'not_found'|'ambiguous'|'failed'|'not_configured'}>{
 if(!token()||process.env.VERCEL_ENV==='preview')return {result:'not_configured'}
 if(!/^dz_[a-f0-9]{32}$/.test(code))return {result:'not_found'}
 // No offset: do not acknowledge or clear pending updates from a user's bot.
 const updates=await telegramCall<Update[]>('getUpdates',{limit:100,timeout:0})
 if(!Array.isArray(updates))return {result:'failed'}
 const now=Math.floor(Date.now()/1000),matches=new Set<string>()
 for(const update of updates){
  const m=update.message
  if(!m||m.text!=='/start '+code||typeof m.date!=='number'||m.date<now-900||m.date>now+60||m.chat?.type!=='private'||m.from?.is_bot!==false||m.from.id!==m.chat.id||!Number.isSafeInteger(m.chat.id))continue
  const chat=String(m.chat.id)
  if(validChat(chat))matches.add(chat)
 }
 if(matches.size===1)return {result:'found',chat:[...matches][0]}
 return {result:matches.size?'ambiguous':'not_found'}
}
const dashboard='https://digitally-dz.vercel.app/adminxyz'
export function notifyOrder(total:number,itemCount:number){
 return send('Digitally DZ • Nouvelle commande à vérifier\nArticles : '+itemCount+'\nMontant : '+total+' DA\nLe paiement reste à vérifier.\n'+dashboard)
}
export function testTelegram(){
 return send('Digitally DZ • Test des notifications\nAucune commande réelle ni aucun paiement.\n'+dashboard)
}
