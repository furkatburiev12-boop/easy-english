const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'no-preference'});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'domcontentloaded'});
 const intro=p.locator('#flight285');
 await intro.waitFor({state:'attached',timeout:8000});
 assert.equal(await intro.locator('strong').textContent(),'Easy English');
 assert.equal(await intro.locator('.letter302').count(),11);
 assert.equal(await intro.locator('.star302').count(),3);
 assert.equal(await intro.locator('.read285 span').count(),0);
 assert.equal(await intro.locator('.star302').first().evaluate(e=>getComputedStyle(e).animationName),'twinkle302');
 assert.equal(await intro.locator('.letter302').first().evaluate(e=>getComputedStyle(e).animationName),'write302');
 assert.ok(await intro.locator('strong').evaluate(e=>e.getBoundingClientRect().width<=innerWidth));
 // Complete lettering before the original 4.6-second launch animation ends.
 await p.waitForFunction(()=>{const e=document.querySelector('#flight285 .letter302:last-child');return e&&Number(getComputedStyle(e).opacity)>.99},{},{timeout:4000});
 if(process.argv[3])await p.screenshot({path:process.argv[3]});
 const percent=Number(await intro.locator('.track285').getAttribute('aria-valuenow'));
 assert.ok(percent>=0&&percent<=100);
 await intro.waitFor({state:'detached',timeout:11000});
 assert.deepEqual(errors,[]);
 console.log('PASS 302: 3D title writes progressively, three stars twinkle, opening label removed, original progress/finish timing works');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
