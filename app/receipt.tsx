'use client'
import {useId,useState} from 'react'
import {Paperclip,Trash2} from 'lucide-react'
import {receiptLimit,receiptSide} from '../lib/receipt'
import type {Language} from '../lib/product-copy'

async function prepare(file:File){
 const source=await createImageBitmap(file)
 try{
  const canvas=document.createElement('canvas')
  const ctx=canvas.getContext('2d')
  if(!ctx)throw Error()
  for(const side of [receiptSide,1280,960]){
   const scale=Math.min(1,side/Math.max(source.width,source.height))
   canvas.width=Math.max(1,Math.round(source.width*scale))
   canvas.height=Math.max(1,Math.round(source.height*scale))
   ctx.fillStyle='white'
   ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.drawImage(source,0,0,canvas.width,canvas.height)
   for(const quality of [.85,.72,.6]){
    const data=canvas.toDataURL('image/jpeg',quality).split(',')[1]
    if(data&&data.length<=receiptLimit)return data
   }
  }
  throw Error()
 }finally{source.close()}
}

export function ReceiptInput({language='fr',ar=false,required=false,disabled=false,preview=false}:{
 language?:Language,ar?:boolean,required?:boolean,disabled?:boolean,preview?:boolean
}){
 const [jpeg,set]=useState(''),[loading,wait]=useState(false),[error,warn]=useState('')
 const id=useId(),t=(fr:string,arabic:string,en:string)=>language==='en'?en:language==='ar'||ar?arabic:fr
 async function choose(file:File){
  set('');warn('')
  if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>6*1024*1024){
   warn(t('Choisissez une image JPG, PNG ou WebP de 6 Mo maximum.','اختر صورة JPG أو PNG أو WebP بحجم لا يتجاوز 6 ميغابايت.',"Choose a JPG, PNG or WebP image up to 6 MB."));return
  }
  wait(true)
  try{set(await prepare(file))}
  catch{warn(t('Image illisible. Essayez une autre capture.','تعذّر فتح الصورة. جرّب لقطة أخرى.',"Could not read the image. Try another photo."))}
  finally{wait(false)}
 }
 return <div className="receiptBox">
 <strong>{t('Reçu du transfert','وصل التحويل',"Transfer receipt")} {required?'*':t('(facultatif)','(اختياري)',"(optional)")}</strong>
 <small id={id}>{preview?'Essai local. Choisissez une image fictive. Elle reste sur cet appareil.':t('Seul le vendeur verra le reçu. Masquez votre solde, vos codes et vos numéros de carte.','لن يرى الوصل إلا البائع. أخفِ الرصيد والرموز وأرقام البطاقة.',"Only the seller can view your receipt. Hide your balance, codes and card numbers.")}</small>
 {!preview&&<input type="hidden" name="receipt" value={jpeg}/>}
 {jpeg?<div className="receiptRow">
 <img src={'data:image/jpeg;base64,'+jpeg} alt={t('Aperçu du reçu','معاينة الوصل',"Receipt preview")}/>
 <button type="button" disabled={disabled} onClick={()=>set('')}><Trash2 size={17}/>{t('Retirer','إزالة',"Remove")}</button>
 </div>:<label className="receiptPick">
 <Paperclip size={18}/><span aria-live="polite">{loading?t('Préparation…','جارٍ التحضير…',"Preparing…"):t('Ajouter une image','أضف صورة',"Add an image")}</span>
 <input type="file" disabled={disabled||loading} accept="image/jpeg,image/png,image/webp" aria-describedby={id} aria-required={required}
 onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f)void choose(f)}}/>
 </label>}
 {!jpeg&&<small>{t('JPG, PNG ou WebP · 6 Mo max.','JPG أو PNG أو WebP · 6 ميغابايت كحد أقصى',"JPG, PNG or WebP · 6 MB max.")}</small>}
 {error&&<small role="alert">{error}</small>}
 {!preview&&<button type="submit" className="btn full" disabled={disabled||loading||(required&&!jpeg)}>
 {disabled?t('Envoi…','جارٍ الإرسال…',"Submitting…"):t('Confirmer la commande','تأكيد الطلب',"Confirm order")}</button>}
 </div>
}
