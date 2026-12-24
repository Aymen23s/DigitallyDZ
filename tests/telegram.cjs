const test=require('node:test')
const assert=require('node:assert/strict')
const ts=require('typescript')
const fs=require('node:fs')
require.extensions['.ts']=(mod,path)=>mod._compile(ts.transpileModule(fs.readFileSync(path,'utf8'),{
 compilerOptions:{esModuleInterop:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,moduleResolution:ts.ModuleResolutionKind.Node10}
}).outputText,path)
Object.assign(process.env,{NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'local-test',DZ_STORE_ACCESS:'isolated-test',NEXT_PUBLIC_ALLOW_SALES:'true'})
const {telegramConfigured,notifyOrder,testTelegram}=require('../lib/telegram.ts')
const {POST}=require('../app/api/order/route.ts')
const {GET,POST:TEST}=require('../app/api/telegram/route.ts')
const configure=()=>Object.assign(process.env,{DZ_TELEGRAM_BOT_TOKEN:'12345:abcdefghijklmnopqrstuvwxyzABC',DZ_TELEGRAM_CHAT_ID:'123456789'})
const clear=()=>{delete process.env.DZ_TELEGRAM_BOT_TOKEN;delete process.env.DZ_TELEGRAM_CHAT_ID}
test('missing configuration does not contact Telegram',async t=>{
 clear()
 t.mock.method(global,'fetch',()=>{throw Error('unexpected network')})
 assert.equal(telegramConfigured(),false)
 assert.equal(await notifyOrder(1234,2),'not_configured')
 configure()
 process.env.DZ_TELEGRAM_CHAT_ID='-1234'
 assert.equal(telegramConfigured(),false)
 clear()
})
test('private alert and test include no customer details and no paid broadcast',async t=>{
 configure()
 const messages=[]
 t.mock.method(global,'fetch',async(url,opts)=>{
  assert.equal(new URL(url).hostname,'api.telegram.org')
  assert.equal(opts.method,'POST')
  assert.ok(opts.signal)
  const body=JSON.parse(opts.body)
  assert.equal(body.chat_id,'123456789')
  assert.deepEqual(Object.keys(body).sort(),['chat_id','link_preview_options','text'])
  messages.push(body.text)
  return Response.json({ok:true})
 })
 assert.equal(await notifyOrder(1500,2),'sent')
 assert.match(messages[0],/1500 DA/)
 assert.match(messages[0],/Articles : 2/)
 assert.equal(await testTelegram(),'sent')
 assert.match(messages[1],/Aucune commande réelle/)
 clear()
})
test('unauthenticated status or test route cannot send messages',async t=>{
 configure()
 t.mock.method(global,'fetch',()=>{throw Error('unexpected network')})
 const req=()=>new Request('http://localhost/api/telegram')
 assert.equal((await GET(req())).status,403)
 assert.equal((await TEST(req())).status,403)
 const cross=new Request('http://localhost/api/telegram',{headers:{authorization:'Bearer fake','sec-fetch-site':'cross-site'}})
 assert.equal((await TEST(cross)).status,403)
 clear()
})
test('notification only after successful order persistence, failure leaves order intact',async t=>{
 configure()
 let stored=false,alerts=0,dbFail=false
 const store={open:true,methods:[{enabled:true,name:'BaridiMob',details:'test only'}],products:[{id:'x',visible:true,name:'test',plans:[{label:'Month',enabled:true,price:1500,uid:'p'}]}]}
 t.mock.method(global,'fetch',async(url,opts)=>{
  const u=new URL(url)
  if(u.hostname==='api.telegram.org'){
   assert.equal(stored,true);alerts++
   assert.doesNotMatch(opts.body,/customer@example.invalid|private-receipt|private-reference|[A-F0-9]{24}/)
   return Response.json({ok:false},{status:503})
  }
  if(u.pathname==='/rest/v1/dz_store')return Response.json({data:store})
  assert.equal(u.pathname,'/rest/v1/dz_orders')
  if(dbFail)return Response.json({message:'conflict'},{status:409})
  stored=true
  return new Response(null,{status:201})
 })
 const post=()=>POST(new Request('http://localhost/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({method:'BaridiMob',email:'customer@example.invalid',reference:'private-reference',lines:[{id:'x',label:'Month',plan:0,price:1500}]})}))
 assert.equal((await post()).status,201)
 assert.equal(alerts,1)
 dbFail=true
 assert.equal((await post()).status,409)
 assert.equal(alerts,1)
 store.open=false
 assert.equal((await post()).status,403)
 assert.equal(alerts,1)
 clear()
})
test('owner pairs only a fresh matching private chat; status and test do not expose chat id',async t=>{
 configure()
 delete process.env.DZ_TELEGRAM_CHAT_ID
 let owner=false,chat=null,updates=[],writes=0,sends=0
 const code='dz_'+ 'a'.repeat(32),now=Math.floor(Date.now()/1000)
 t.mock.method(global,'fetch',async(url,opts)=>{
  const u=new URL(url)
  if(u.hostname==='api.telegram.org'){
   if(u.pathname.endsWith('/getUpdates'))return Response.json({ok:true,result:updates})
   assert.equal(JSON.parse(opts.body).chat_id,'123456789')
   sends++;return Response.json({ok:true,result:{message_id:1}})
  }
  if(u.pathname==='/auth/v1/user')return Response.json({id:'00000000-0000-4000-8000-000000000001',aud:'authenticated',role:'authenticated',email:'test@example.invalid',app_metadata:{},user_metadata:{},created_at:'2026-01-01T00:00:00Z'})
  if(u.pathname==='/rest/v1/dz_store')return Response.json(owner?[{id:1}]:[])
  assert.equal(u.pathname,'/rest/v1/dz_telegram_settings')
  if(opts.method==='PATCH'){
   assert.equal(owner,true)
   const v=JSON.parse(opts.body)
   chat=v.chat_id;writes++
   return Response.json([{id:1}])
  }
  return Response.json([{chat_id:chat}])
 })
 const req=(action,code)=>new Request('http://localhost/api/telegram',{method:action?'POST':'GET',headers:{authorization:'Bearer mock-owner'},body:action?JSON.stringify({action,code}):undefined})
 assert.equal((await TEST(req('pair',code))).status,403)
 owner=true
 updates=[{message:{text:'/start '+code,date:now-1000,chat:{type:'private',id:12},from:{id:12,is_bot:false}}},{message:{text:'/start '+code,date:now,chat:{type:'group',id:-9},from:{id:12,is_bot:false}}}]
 assert.equal((await TEST(req('pair',code))).status,404)
 assert.equal(writes,0)
 updates.push({message:{text:'/start '+code,date:now,chat:{type:'private',id:123456789},from:{id:123456789,is_bot:false}}})
 assert.deepEqual(await (await TEST(req('pair',code))).json(),{result:'paired'})
 assert.equal(chat,'123456789')
 const state=await (await GET(req())).json()
 assert.equal(state.configured,true)
 assert.doesNotMatch(JSON.stringify(state),/123456789/)
 assert.deepEqual(await (await TEST(req('test'))).json(),{result:'sent'})
 assert.equal(sends,1)
 assert.deepEqual(await (await TEST(req('disconnect'))).json(),{result:'disconnected'})
 assert.equal(chat,null)
 clear()
})
