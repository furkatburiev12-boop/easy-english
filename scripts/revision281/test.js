const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:320,height:740},reducedMotion:'reduce'});p.setDefaultTimeout(7000);
 const errors=[];p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 await p.evaluate(()=>{s.lang=1;s.sound=false;s.xp=100;s.done=['0-0'];s.hearts=2;s.coins177=7;s.daily=10;s.day=day();s.review273={items:[],corrected:0,migrated:true};reviewWord273(units[0].w[0],'translate');save();profile()});
 await p.locator('#study281').waitFor();
 assert.equal(await p.textContent('#value281'),'10 / 50 XP');
 for(const n of [20,50,100,150])await p.selectOption('#target281',String(n));
 await p.evaluate(()=>earn(10));await p.reload();await p.evaluate(()=>profile());
 assert.equal(await p.textContent('#value281'),'20 / 150 XP');
 assert.equal(await p.locator('.week281>div').count(),7);
 await p.locator('#study281 summary').click();
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await p.locator('#focus281').click();await p.locator('#reviewRound273').waitFor();await p.locator('#back259').click();
 await p.locator('#words281').click();
 const word=await p.evaluate(()=>units[0].w[0]);
 assert.equal(await p.textContent('#drill281 section h3'),word[0]);
 await p.evaluate(answer=>[...document.querySelectorAll('#drill281 button[id^=choice281]')].find(b=>b.textContent!==answer).click(),word[1]);
 await p.locator('#next281').click();await p.locator('#back259').click();
 await p.locator('#words281').click();
 assert.equal(await p.textContent('#drill281 section h3'),word[0]);
 await p.evaluate(answer=>[...document.querySelectorAll('#drill281 button[id^=choice281]')].find(b=>b.textContent===answer).click(),word[1]);
 await p.reload();
 assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.coins177,s.done,s.cards281['w:'+units[0].w[0][0]].box,s.week281[day()].cards]),[110,2,7,['0-0'],1,2]);
 for(const lang of [0,2,1]){
 await p.evaluate(l=>{s.lang=l;home();profile()},lang);await p.locator('#study281').waitFor();
 assert.equal(await p.locator('#study281').count(),1);
 }
 assert.deepEqual(errors,[]);console.log('PASS 281 goals, weekly activity, multilingual profile, focused practice, missed-word retry, saved review interval and balances');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
