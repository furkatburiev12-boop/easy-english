const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});p.setDefaultTimeout(7000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 const flight=p.locator('#flight285')
 assert.equal(await p.locator('.journey277 .medal278').count()>0,true)
 assert.equal(await p.locator('.tools280').count(),1)
 assert.equal(await p.locator('#nav.nav280').count(),1)
 await p.waitForTimeout(550)
 await p.mouse.click(150,300)
 await p.waitForTimeout(600)
 assert(await flight.isVisible())
 assert(!/Tap to start|ламс кунед|Нажмите/.test(await flight.innerText()))
 await p.waitForFunction(()=>document.querySelector('.track285')?.getAttribute('aria-valuenow')==='100')
 await flight.waitFor({state:'detached'})
 await p.locator('.platform180').first().click()
 await p.locator('#back259').click()
 await p.locator('.journey277').waitFor()
 assert.deepEqual(errors,[])
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
