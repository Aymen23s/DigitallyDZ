'use client'
import {useState,useEffect} from 'react'
import type {SupabaseClient} from '@supabase/supabase-js'
export function TelegramSettings({db}:{db:SupabaseClient}){
 const [configured,setConfigured]=useState<boolean|null>(null),[busy,setBusy]=useState(false),[message,setMessage]=useState('')
 async function request(method:'GET'|'POST'){
  setBusy(true);setMessage('')
  try{
   const {data:{session}}=await db.auth.getSession()
   if(!session)throw Error()
   const res=await fetch('/api/telegram',{method,headers:{authorization:'Bearer '+session.access_token},cache:'no-store'})
   const data=await res.json()
   if(method==='GET'){
    if(!res.ok)throw Error()
    setConfigured(data.configured===true)
   }else if(data.result==='sent')setMessage('Message de test envoyé. Vérifiez votre conversation privée Telegram.')
   else if(data.result==='not_configured'){setConfigured(false);setMessage('Configuration Telegram manquante.')}
   else setMessage('Message non confirmé. Vérifiez le bot et son identifiant de conversation.')
  }catch{setMessage('Accès refusé ou connexion indisponible. Réessayez.')}
  finally{setBusy(false)}
 }
 useEffect(()=>{void request('GET')},[])
 return <section className="payCard">
  <h2>Notifications Telegram</h2>
  <p role="status">{configured===null?'Vérification…':configured?'Configuration présente · livraison à tester':'Non configuré'}</p>
  <p>Une alerte est envoyée après l’enregistrement d’une commande réelle. Elle indique uniquement le nombre d’articles et le montant à vérifier. Aucun e-mail, reçu, référence de transfert ni code de suivi ne quitte la boutique.</p>
  <p>Le tableau des commandes reste la référence si Telegram est indisponible.</p>
  {!configured&&<ol><li>Créez un bot dédié avec <a href="https://t.me/BotFather" target="_blank" rel="noreferrer">BotFather</a>, puis ouvrez sa conversation privée.</li><li>Ajoutez DZ_TELEGRAM_BOT_TOKEN et DZ_TELEGRAM_CHAT_ID dans les <a href="https://vercel.com/xyz-3783/digitally-dz/settings/environment-variables" target="_blank" rel="noreferrer">variables privées Vercel</a>, puis redéployez.</li></ol>}
  <div className="spread"><button type="button" disabled={busy} onClick={()=>void request('GET')}>Actualiser</button>
   <button type="button" className="btn" disabled={busy||!configured} onClick={()=>void request('POST')}>Envoyer un test</button></div>
  {message&&<p role="status">{message}</p>}
 </section>
}
