const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'no-preference'});p.setDefaultTimeout(7000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.addInitScript(()=>{
  window.checkpoints=[];
  requestAnimationFrame(()=>window.start286=performance.now());
  new MutationObserver(records=>{
   for(const r of records)if(r.target.classList.contains('track285'))window.checkpoints.push(Number(r.target.getAttribute('aria-valuenow')))
  }).observe(document,{subtree:true,attributes:true,attributeFilter:['aria-valuenow']})
 })
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 await p.locator('#flight285').waitFor({state:'detached'})
 assert.deepEqual(await p.evaluate(()=>window.checkpoints),[14,29,43,57,71,86,100])
 assert(await p.evaluate(()=>performance.now()-window.start286>=2200))
 await p.reload()
 await p.locator('.track285[aria-valuenow="100"]').waitFor()
 await p.locator('#flight285').click()
 await p.locator('#flight285').waitFor({state:'detached',timeout:1500})
 for(let i=0;i<3;i++){
   const task=p.locator('.land180').first().locator('.platform180').first()
   await task.click()
   await p.locator('#back259').click()
   await task.waitFor({state:'visible'})
 }
 assert.deepEqual(errors,[])
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
