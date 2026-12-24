'use client'
import {useState,useEffect} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
export function TelegramSettings({db}:{db:SupabaseClient}){
 const [status,setStatus]=useState<{configured:boolean,tokenConfigured:boolean,paired:boolean,envChat:boolean}|null>(null)
 const [busy,setBusy]=useState(false),[message,setMessage]=useState(''),[code,setCode]=useState('')
 async function request(action:'status'|'test'|'pair'|'disconnect'){
  setBusy(true);setMessage('')
  try{
   const {data:{session}}=await db.auth.getSession()
   if(!session)throw Error()
   const headers={authorization:'Bearer '+session.access_token,'content-type':'application/json'}
   const res=await fetch('/api/telegram',{method:action==='status'?'GET':'POST',headers,cache:'no-store',body:action==='status'?undefined:JSON.stringify({action,code:action==='pair'?code:undefined})})
   const data=await res.json()
   if(action==='status'){
    if(!res.ok)throw Error()
    setStatus(data)
   }else if(data.result==='sent')setMessage('Message de test envoyé. Vérifiez votre conversation privée Telegram.')
   else if(data.result==='paired'||data.result==='disconnected'){
    setCode('')
    const current=await fetch('/api/telegram',{headers,cache:'no-store'})
    if(!current.ok)throw Error()
    setStatus(await current.json())
    setMessage(data.result==='paired'?'Conversation privée associée. Envoyez un test.':'Conversation dissociée.')
   }else if(data.result==='not_found')setMessage('Code non trouvé. Ouvrez le bot et envoyez le code exact, puis réessayez dans les 15 minutes.')
   else if(data.result==='ambiguous')setMessage('Plusieurs conversations correspondent. Générez un nouveau code.')
   else if(data.result==='not_configured')setMessage('Configuration Telegram manquante.')
   else if(data.result==='env_configured')setMessage('La conversation est configurée dans les variables Vercel.')
   else setMessage('Opération non confirmée. Vérifiez le bot et réessayez.')
  }catch{setMessage('Accès refusé ou connexion indisponible. Réessayez.')}
  finally{setBusy(false)}
 }
 useEffect(()=>{void request('status')},[])
 function generate(){setCode('dz_'+crypto.randomUUID().replaceAll('-',''));setMessage('')}
 return <section className="payCard">
  <h2>Notifications Telegram</h2>
  <p role="status">{status===null?'Vérification…':status.configured?'Conversation associée · livraison à tester':status.tokenConfigured?'Bot configuré · associez votre conversation':'Bot non configuré'}</p>
  <p>Une alerte suit l’enregistrement d’une commande réelle : uniquement le nombre d’articles et le montant à vérifier. Aucun e-mail, reçu, référence ni code de suivi ne quitte la boutique. Le tableau des commandes reste la référence si Telegram est indisponible.</p>
  {status&&!status.tokenConfigured&&<p>Ajoutez uniquement <b>DZ_TELEGRAM_BOT_TOKEN</b> comme secret Production dans les <a href="https://vercel.com/xyz-3783/digitally-dz/settings/environment-variables" target="_blank" rel="noreferrer">variables Vercel</a>, puis redéployez. Ne partagez jamais le token.</p>}
  {status?.tokenConfigured&&!status.envChat&&<div>
   <button type="button" disabled={busy} onClick={generate}>{status.paired?'Associer une autre conversation':'Générer un code de connexion'}</button>
   {code&&<><p><a href={'https://t.me/DigitallyDzBOT?start='+encodeURIComponent(code)} target="_blank" rel="noreferrer">Ouvrir le bot et appuyer sur Start</a>, ou envoyer exactement ce message :</p>
    <p style={{overflowWrap:'anywhere'}}><code>/start {code}</code></p>
    <button type="button" disabled={busy} onClick={()=>void request('pair')}>Associer ma conversation</button></>}
  </div>}
  <div className="spread"><button type="button" disabled={busy} onClick={()=>void request('status')}>Actualiser</button>
   <button type="button" className="btn" disabled={busy||!status?.configured} onClick={()=>void request('test')}>Envoyer un test</button>
   {status?.paired&&!status.envChat&&<button type="button" disabled={busy} onClick={()=>{if(confirm('Dissocier la conversation Telegram ?'))void request('disconnect')}}>Dissocier</button>}</div>
  {message&&<p role="status">{message}</p>}
 </section>
}
