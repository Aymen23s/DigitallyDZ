// Run with node --test tests/checkout.cjs. All network requests are mocked.
const test=require('node:test')
const assert=require('node:assert/strict')
const ts=require('typescript')
const fs=require('node:fs')
require.extensions['.ts']=(mod,path)=>mod._compile(ts.transpileModule(fs.readFileSync(path,'utf8'),{
 compilerOptions:{esModuleInterop:true,resolveJsonModule:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,moduleResolution:ts.ModuleResolutionKind.Node10}
}).outputText,path)
Object.assign(process.env,{
 NEXT_PUBLIC_SUPABASE_URL:'http://127.0.0.1:54321',
 NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:'local-test',
 DZ_STORE_ACCESS:'isolated-test', NEXT_PUBLIC_ALLOW_SALES:'true'
})
const {POST}=require('../app/api/order/route.ts')
const {GET}=require('../app/api/store/route.ts')
const data={open:true,methods:[{enabled:true,name:'BaridiMob',details:'test only'}],
 products:[{id:'test',visible:true,name:'Example',plans:[
  {label:'Disabled',enabled:false,price:75,uid:'ignore'},
  {label:'Month',enabled:true,price:1500,uid:'stable'}
 ]}]}
const checkout={method:'BaridiMob',email:'test@example.invalid',reference:'trial',
 lines:[{id:'test',label:'Month',plan:0,price:1500,planId:'untrusted'}]}
const post=input=>POST(new Request('http://localhost/api/order',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(input)}))
let saved
test('checkout, cost isolation, totals and tracking',async t=>{
 t.mock.method(global,'fetch',async (url,opts)=>{
  const endpoint=new URL(url)
  assert.equal(endpoint.hostname,'127.0.0.1')
  const headers=new Headers(opts.headers)
  assert.equal(headers.get('x-dz-access'),'isolated-test')
  if(endpoint.pathname==='/rest/v1/dz_store'){
   assert.equal(endpoint.searchParams.get('select'),'data')
   return Response.json({data})
  }
  assert.equal(endpoint.pathname,'/rest/v1/dz_orders')
  if(opts.method==='POST'){
   saved=JSON.parse(opts.body)
   return new Response(null,{status:201})
  }
  assert.equal(headers.get('x-dz-code'),saved.code)
  assert.equal(endpoint.searchParams.get('select'),'code,created_at,products,total,status')
  return Response.json({receipt_jpeg:saved.receipt_jpeg,customer:saved.customer,code:saved.code,total:saved.total,products:saved.products,status:2})
 })
 const catalog=await (await GET()).json()
 assert.equal(catalog.products[0].plans.length,1)
 assert.equal(catalog.methods[0].name,'BaridiMob')
 assert.equal((await post({...checkout,lines:[{...checkout.lines[0],price:1}]})).status,409)
 assert.equal((await post({...checkout,method:'invalid'})).status,400)
 data.products[0].plans.push({label:'Large',enabled:true,price:Number.MAX_SAFE_INTEGER,uid:'large'})
 assert.equal((await post({...checkout,lines:[...checkout.lines,{id:'test',label:'Large',plan:1,price:Number.MAX_SAFE_INTEGER}]})).status,409)
 assert.equal(saved,undefined)
 data.products[0].plans.pop()
 const response=await post(checkout)
 assert.equal(response.status,201)
 const receipt=await response.json()
 assert.equal(receipt.total,1500)
 assert.equal(saved.products[0].planId,'stable')
 const tracked=await (await post({code:receipt.code})).json()
 assert.equal(tracked.status,2)
 assert.deepEqual(tracked.products,[{name:'Example',label:'Month',price:1500}])
 assert.doesNotMatch(JSON.stringify([catalog,tracked]),/purchase_dzd|supplier_costs|@example.invalid/)
 assert.equal(saved.receipt_jpeg,null)
 const sharp=require('sharp')
 const image=await sharp({create:{width:100,height:180,channels:3,background:'white'}}).jpeg().withMetadata().toBuffer()
 const jpeg=image.toString('base64')
 assert.equal((await post({...checkout,receipt:'data:image/jpeg;base64,'+jpeg})).status,422)
 data.methods[0].receiptRequired=true
 assert.equal((await post(checkout)).status,422)
 assert.equal((await post({...checkout,receipt:'/9j/AAAA'})).status,422)
 assert.equal((await post({...checkout,receipt:'x'.repeat(550000)})).status,413)
 assert.equal((await post({...checkout,reference:'x'.repeat(12000)})).status,413)
 const accepted=await post({...checkout,receipt:jpeg})
 assert.equal(accepted.status,201)
 assert.ok(saved.receipt_jpeg.startsWith('/9j/'))
 const meta=await sharp(Buffer.from(saved.receipt_jpeg,'base64')).metadata()
 assert.equal(meta.exif,undefined)
 assert.equal(meta.height,180)
 const tracking=await (await post({code:saved.code})).json()
 assert.doesNotMatch(JSON.stringify([await accepted.json(),tracking]),/receipt|\/9j\/|@example.invalid/)
 data.open=false
 assert.equal((await post({...checkout,receipt:jpeg})).status,403)
 assert.equal((await post(checkout)).status,403)
 assert.deepEqual((await (await GET()).json()).methods,[])
})
