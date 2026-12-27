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
  const settings=p.locator('.tab-profile276 > #openSettings229:last-child')
  await settings.waitFor()
  assert(await p.evaluate(()=>{
   const rows=[...document.querySelectorAll('.action289')]
   return rows.length>=6 && document.documentElement.scrollWidth<=innerWidth+1 &&
    rows.every(b=>b.offsetHeight>=54 && getComputedStyle(b).minHeight==="54px" && b.querySelector('svg').getBoundingClientRect().width===34 &&
    getComputedStyle(b).backgroundImage===getComputedStyle(rows[0]).backgroundImage)
  }))
  await settings.click()
  await p.locator('#settingsGroups229').waitFor()
  await p.locator('#back259').click()
  await settings.waitFor()
 }
 assert.deepEqual(errors,[])
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
