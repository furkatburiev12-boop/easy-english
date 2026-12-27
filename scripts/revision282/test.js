const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});p.setDefaultTimeout(7000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 await p.evaluate(()=>{s.sound=false;s.lang=1;s.xp=635;s.done=['0-0'];s.hearts=3;save();profile()});
 await p.locator('#reports282 summary').click();
 assert.equal(await p.evaluate(()=>localStorage.getItem('eeReports282')),null);
 await p.locator('#enable282').click();
 const data=JSON.parse(await p.inputValue('#text282'));
 assert.match(data.device,/^[a-f0-9]{32}$/);
 assert.equal(data.rows[0].xp,0);assert.equal(data.rows[0].lessons,0);
 assert.deepEqual(Object.keys(data.rows[0]).sort(),['date','lang','lessons','level','seconds','version','xp']);
 await p.evaluate(()=>earn(10));await p.reload();
 await p.evaluate(()=>profile());await p.locator('#reports282 summary').click();
 const b=JSON.parse(await p.inputValue('#text282'));
 assert.equal(b.device,data.device);assert.equal(b.rows[0].xp,10);
 await p.locator('#stop282').click();
 assert.equal(await p.evaluate(()=>localStorage.getItem('eeReports282')),null);
 assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done]),[645,3,['0-0']]);
 assert.deepEqual(errors,[]);console.log('PASS 282 voluntary local reports, data minimization, daily totals, persistence and deletion');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
