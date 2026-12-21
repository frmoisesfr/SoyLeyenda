// Validación opcional en una carpeta web ya preparada. Perfiles de prueba sin conexión.
const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path')
const url=require('node:url').pathToFileURL(path.resolve(process.argv[2],'index.html')).href
const take=process.argv[3]
async function test(browser,width,height){
 const page=await browser.newPage({offline:true,viewport:{width,height},isMobile:width<960,hasTouch:width<960})
 page.setDefaultTimeout(4500)
 const errors=[],cuts=[]
 page.on('pageerror',e=>{errors.push(e.message);console.log(String(e.stack).slice(0,320))})
 page.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 const click=async(a,key='do')=>page.locator('[data-'+key+'="'+a+'"]:visible').last().click()
 const phone=a=>click(a,'phone')
 const check=async k=>{
   const dx=await page.evaluate(()=>Math.max(document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('dialog[open]')].map(e=>e.scrollWidth-e.clientWidth)))
   if(dx>2)cuts.push([k,dx])
 }
 const snap=async k=>{
  await check(k)
  if(take){
   await page.waitForTimeout(300)
   await page.screenshot({path:path.join(take,k+width+'.jpg'),quality:86})
  }
 }
 const skip=async()=>{if(await page.isVisible('#film-skip'))await page.click('#film-skip')}
 try{
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#film-skip');await skip()
  await page.fill('input[name=name]','Dani Soler')
  for(let n=1;n<4;n++){await check('welcome'+n);await page.click('#next23')}
  await snap('review')
  await page.click('#prev23');await page.click('#next23')
  await page.evaluate(()=>{s.seed=8})
  await page.click('#debut button[type=submit]');await click('close')
  await page.evaluate(()=>scrollTo(0,0));await snap('portada')
  const box=await page.locator('#main [data-do=continue]').boundingBox()
  assert.ok(box.y>=0&&box.y+box.height<=height-(width<=850?64:0),JSON.stringify(box))
  assert.equal(await page.locator('nav button').count(),5)
  assert.equal(await page.locator('[data-do=reset]').count(),0)
  const count=await page.locator('button:visible').count()
  await click('options');await snap('ajustes')
  await click('opt-screen')
  for(const name of ['light','modern','vintage','night','dark']){
   await click('path-theme-'+name);await check(name)
   assert.equal(await page.getAttribute('html','data-theme'),name)
  }
  await click('motion');await click('motion');await click('ui-back');await click('opt-audio')
  await page.locator('#voices').fill('40');await click('ui-back');await click('opt-race');await click('g-mode-1');await click('ui-back')
  await click('backups');await click('reset');await check('reset');await click('close')
  for(const [menu,items] of Object.entries({track:['r-circuit','g-data','rival','g-world','path-grid'],box:['r-lab','v-berto','g-garage','budget'],rider:['g-health','r-pilot','g-life','r-life','path-people','g-bank','g-agenda','g-museum','r-cinema','v-book']})){
   await click(menu);await snap(menu)
   for(const a of items){
    await click(a);await page.waitForSelector('#dialog[open]');await check(a);await click('close')
   }
  }
  for(const [menu,items] of Object.entries({track:['calendar','table','results'],box:['paddock'],rider:['pilot','legacy']})){
    for(const a of items){await click(menu);await click(a);await check(a);if(a==='table'){await click('scores-0');await click('close')}await page.locator('.return23').click()}
  }
  await click('rider');await click('path-people');await page.locator('.person summary').first().click();await click('contact23-0');await phone('close');await page.waitForTimeout(200);await click('close')
  await click('phone');await phone('news');await click('v-press');await click('ui-back');await phone('close');await page.waitForTimeout(200)
  await click('phone')
  for(const tab of ['market','social','news','messages','voices','messages','circle']){await phone(tab);await check(tab)}
  await phone('close');await click('home')
  await page.evaluate(()=>{
   let n=0
   while(s.beat!=='office'&&n++<40){
    if(s.beat)G.resume(s)
    else if(Lives.pending(s)){Lives.act(s,0);Lives.act(s,0);Lives.finish(s)}
    else if(G.bonds.pending(s))G.respond(s,G.bonds.pending(s).n,1)
    else G.choose(s,0)
   }
   if(s.beat!=='office')throw Error('oficina')
   save();render();play()
  })
  await skip();await click('phone-market');await phone('resume');await page.waitForTimeout(180)
  assert.equal(await page.evaluate(()=>s.sponsor),null)
  await click('phone-market')
  const id=width>900?1:0
  for(const a of ['offer-'+id,'counter-1','review','cancel','review','sign'])await phone(a)
  await snap('firma')
  const b=await page.locator('[data-phone=resume]').boundingBox()
  assert.ok(b.y>=0&&b.y+b.height<=height)
  await phone('resume');await page.waitForSelector('#dialog [data-do=beat]')
  await click('beat');await skip()
  await page.waitForSelector('[data-do=v-finish]')
  await page.reload({waitUntil:'domcontentloaded'});await page.waitForSelector('.scene21')
  assert.equal(await page.evaluate(()=>s.sponsor),id)
  console.log({width,height,count,cuts,errors})
  assert.deepEqual(errors,[]);assert.deepEqual(cuts,[])
 }catch(e){
   console.log(width,cuts,errors,await page.evaluate(()=>document.querySelector('dialog[open]')?.innerText.slice(0,160)))
   if(take)await page.screenshot({path:path.join(take,'error'+width+'.jpg')})
   throw e
 }finally{await page.close()}
}
;(async()=>{
 if(take)fs.mkdirSync(take,{recursive:true})
 const browser=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({channel:'chrome'})
 try{
 for(const dimensions of [[390,844],[320,568],[1440,900],[844,390],[768,1024],[1024,768]]){
   if(!process.env.WIDTHS||process.env.WIDTHS.split(',').includes(String(dimensions[0])))await test(browser,...dimensions)
 }
 }finally{await browser.close()}
})()
