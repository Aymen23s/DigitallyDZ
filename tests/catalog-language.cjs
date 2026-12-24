const test=require('node:test'),assert=require('node:assert/strict'),ts=require('typescript'),fs=require('node:fs')
require.extensions['.ts']=(mod,path)=>mod._compile(ts.transpileModule(fs.readFileSync(path,'utf8'),{compilerOptions:{esModuleInterop:true,target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS,moduleResolution:ts.ModuleResolutionKind.Node10}}).outputText,path)
const {defaults,hydrate}=require('../lib/catalog.ts')
const {localized,englishDuration,languages}=require('../lib/product-copy.ts')
test('legacy catalogue upgrades copy without changing plan ids, labels, prices or visibility',()=>{
 const store=structuredClone(defaults)
 store.products[0].plans[0].price=1000
 store.products[0].plans[0].uid='stable'
 store.products[0].plans[0].enabled=false
 store.products[1].fr='Mon texte personnalisé'
 const normalized=hydrate(store)
 assert.equal(normalized.products.length,11)
 assert.equal(normalized.products[0].plans[0].price,1000)
 assert.equal(normalized.products[0].plans[0].uid,'stable')
 assert.equal(normalized.products[0].plans[0].enabled,false)
 assert.equal(normalized.products[1].fr,'Mon texte personnalisé')
 assert.equal(normalized.products[0].plans[0].label,'1 mois')
 assert.equal(normalized.products[0].plans[0].en,'1 month')
 for(const p of normalized.products){
  assert.ok(p.fr&&p.ar)
  for(const lang of languages)assert.equal(p.features[lang].length,3)
 }
 assert.equal(localized(normalized.site.text.heading,'en'),'Your subscriptions')
 assert.equal(localized(normalized.site.labels[0],'en'),'All')
 assert.equal(normalized.open,false)
 normalized.products[0].features.fr[0]='edit'
 assert.notEqual(hydrate(store).products[0].features.fr[0],'edit')
})
test('merchant copy and explicit translations remain intact, dates translate without changing checkout identity',()=>{
 const store=structuredClone(defaults)
 store.products[0].fr='Titre personnalisé'
 store.products[0].en='My custom copy'
 store.products[0].features={fr:['special'],ar:[],en:[]}
 store.products[0].plans[0].en='Custom monthly'
 store.site={labels:[['Tout','الجميع']],text:{heading:['Personnalisé','خاص']},faq:[{q:['Question','سؤال'],a:['Réponse','جواب']}]}
 const n=hydrate(store)
 assert.equal(n.products[0].en,'My custom copy')
 assert.deepEqual(n.products[0].features.fr,['special'])
 assert.equal(n.products[0].plans[0].en,'Custom monthly')
 assert.equal(localized(n.site.text.heading,'en'),'Personnalisé')
 assert.equal(n.site.faq[0].q.length,3)
 assert.equal(englishDuration('Pro · 7 jours'),'Pro · 7 days')
 assert.equal(englishDuration('18 mois'),'18 months')
})
