const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});p.setDefaultTimeout(7000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 await p.locator('#flight285').waitFor({state:'detached',timeout:15000})
 const check=async key=>{
  const slot=p.locator('[data-ad-placement="'+key+'"]')
  await slot.waitFor({state:'attached'})
  assert.equal(await slot.count(),1)
  assert.equal(await slot.isVisible(),false)
  assert.equal(await slot.evaluate(e=>e.getBoundingClientRect().height),0)
  assert.equal(await slot.getAttribute('aria-hidden'),'true')
 }
 const state=()=>p.evaluate(()=>[s.xp,s.hearts,s.coins177,s.done.slice()])
 const before=await state()
 await check('map')
 await p.evaluate(()=>games())
 await check('games')
 await p.evaluate(()=>profile())
 await p.locator('#openRewards271').click()
 await check('rewarded')
 await p.locator('#shop271Open').click()
 await check('rewarded')
 assert.deepEqual(await state(),before)
 await p.evaluate(()=>home())
 await check('map')
 await p.evaluate(()=>{ /* Exercise the existing real completion path. */ complete(0,0) })
 await check('lessonComplete')
 await p.locator('#continue270').click()
 await check('map')
 assert.deepEqual(errors,[])
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
