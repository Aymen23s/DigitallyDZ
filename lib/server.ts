import {createClient} from '@supabase/supabase-js'
import {supaUrl,publishable,sales,type Store} from './catalog'
export function backend(code=''){
 const token=process.env.DZ_STORE_ACCESS
 if(!token||!supaUrl||!publishable)throw Error('Store unavailable')
 return createClient(supaUrl,publishable,{auth:{autoRefreshToken:false,persistSession:false,detectSessionInUrl:false},global:{headers:{'x-dz-access':token,'x-dz-code':code},fetch:(url,init)=>fetch(url,{...init,cache:'no-store'})}})
}
export async function catalog():Promise<Store>{
 const {data,error}=await backend().from('dz_store').select('data').eq('id',1).single()
 if(error||!data?.data)throw Error('Store unavailable')
 const store=data.data as Store
 const open=sales&&store.open
 return {site:store.site,open,products:store.products.filter(p=>p.visible).map(p=>({...p,plans:p.plans.filter(o=>o.enabled)})),methods:open?store.methods.filter(m=>m.enabled&&m.details.trim()):[]}
}
export const json=(body:unknown,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'private, no-store'}})
