const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});p.setDefaultTimeout(7000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 for(const lang of [1,2,0]){
  await p.evaluate(l=>{s.lang=l;home();profile()},lang)
  const settings=p.locator('.tabHero276 + #openSettings229')
  await settings.waitFor()
  const box=await settings.boundingBox()
  assert(box.y>=0 && box.y+box.height<670)
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1 && document.querySelector('.tab-profile276').lastElementChild.id==='reports282'))
  await settings.click()
  await p.locator('#settingsGroups229').waitFor()
  await p.locator('#back259').click()
  await settings.waitFor()
 }
 assert.deepEqual(errors,[])
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
