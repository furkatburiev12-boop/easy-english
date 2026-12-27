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
 const report=JSON.stringify({device:'a'.repeat(32),rows:[]});
 await p.evaluate(report=>{localStorage.setItem('eeReports282',report);s.sound=false;s.xp=635;s.done=['0-0'];s.hearts=3;save()},report);
 for(const lang of [0,1,2]){
  await p.evaluate(lang=>{s.lang=lang;save();profile()},lang)
  assert.equal(await p.locator('#reports282').count(),0)
  assert.equal(await p.locator('#enable282,#text282,#stop282,#copy282').count(),0)
  assert.equal(await p.getByText(/Usage report|Ҳисоботи истифода|Отчёт об использовании/).count(),0)
 }
 await p.reload();
 await p.locator('#flight285').waitFor({state:'detached',timeout:15000})
 await p.evaluate(()=>profile());
 assert.equal(await p.locator('#reports282').count(),0);
 assert.equal(await p.evaluate(()=>typeof install282),'undefined');
 assert.equal(await p.evaluate(()=>localStorage.getItem('eeReports282')),report);
 assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done]),[635,3,['0-0']]);
 assert.deepEqual(errors,[]);console.log('PASS 295 manual reports absent in all languages; old report inert; learning progress preserved');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
