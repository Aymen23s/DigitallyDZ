// Server-side only. The destination must be the owner's private Telegram chat.
// Neither the customer details nor the bearer-like tracking code leave the store.
type Result = 'sent' | 'failed' | 'not_configured'
function config(){
 const token=process.env.DZ_TELEGRAM_BOT_TOKEN?.trim()
 const chat=process.env.DZ_TELEGRAM_CHAT_ID?.trim()
 if(!token||!chat||!/^\d+:[A-Za-z0-9_-]{20,}$/.test(token)||!/^[1-9]\d{0,15}$/.test(chat))return null
 return {token,chat}
}
export const telegramConfigured=()=>!!config()
async function send(text:string):Promise<Result>{
 const credentials=config()
 if(!credentials)return 'not_configured'
 try{
  const response=await fetch('https://api.telegram.org/bot'+credentials.token+'/sendMessage',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({chat_id:credentials.chat,text,link_preview_options:{is_disabled:true}}),
   cache:'no-store',signal:AbortSignal.timeout(3500)
  })
  if(!response.ok)return 'failed'
  const result=await response.json()
  return result?.ok===true?'sent':'failed'
 }catch{return 'failed'}
}
const dashboard='https://digitally-dz.vercel.app/adminxyz'
export function notifyOrder(total:number,itemCount:number){
 return send('Digitally DZ • Nouvelle commande à vérifier\nArticles : '+itemCount+'\nMontant : '+total+' DA\nLe paiement reste à vérifier.\n'+dashboard)
}
export function testTelegram(){
 return send('Digitally DZ • Test des notifications\nAucune commande réelle ni aucun paiement.\n'+dashboard)
}
