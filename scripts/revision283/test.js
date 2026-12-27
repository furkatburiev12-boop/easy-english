const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'no-preference'});p.setDefaultTimeout(7000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 const cover=p.locator('#eeWelcome283')
 assert.equal(await cover.innerText(),'Easy English')
 await p.waitForTimeout(770)
 assert.equal(await cover.isVisible(),true)
 assert(await cover.evaluate(e=>e.querySelector("svg").getBoundingClientRect().width<=e.clientWidth))
 await p.screenshot({path:process.argv[3]+'/welcome.png'})
 await cover.waitFor({state:'detached'})
 assert(await p.locator('header').first().isVisible())
 assert.deepEqual(errors,[])
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
