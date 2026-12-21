const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{
 const root=path.resolve(process.argv[2]),preview=process.argv[3];
 const server=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(f).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1.5}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  const shot=async name=>{if(preview){fs.mkdirSync(preview,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(preview,name+'.png'),animations:'disabled'})}};
  const click=async id=>p.locator('#'+id).click(),back=()=>click('back259');
  const balance=()=>p.evaluate(()=>[s.xp,s.coins177,s.hearts,s.streak,s.daily,s.chests]);
  const hub=async()=>{await p.evaluate(()=>profile());await click('openRewards271');await p.locator('#rewardHub271').waitFor()};
  await p.evaluate(()=>{s.lang=1;s.hearts=2;s.xp=590;s.done=Array.from({length:10},(_,i)=>Math.floor(i/5)+'-'+i%5);s.chests=[1];s.coins177=50;s.streak=5;let y=new Date();y.setDate(y.getDate()-1);s.day=day(y);s.daily=40;s.daily177={date:day(),lessons:1,vocab:1,reading:1,claimed:true};s.sound=false;s.theme='light';delete s.rewards271;save()});
  await p.reload({waitUntil:'load'});await hub();
  assert.deepEqual(await balance(),[590,50,2,5,40,[1]]);
  assert.equal(await p.locator('.rewardDayDone271').count(),5);
  assert.equal(await p.locator('.rewardTile271').count(),5);await shot('rewards-light');
  await click('daily271Open');assert.equal(await p.locator('#claimDaily271').isDisabled(),true);assert.equal(await p.locator('#claimBonus271').isDisabled(),true);
  await back();
  // Simulate a not-yet-claimed daily challenge in the test fixture.
  await p.evaluate(()=>{s.rewards271.dailyClaims=[];s.daily177.claimed=false;save()});
  await click('daily271Open');await click('claimDaily271');assert.equal(await p.locator('#claimDaily271').isDisabled(),true);assert.equal((await balance())[1],100);
  await p.evaluate(()=>earn(50));await back();await click('daily271Open');assert.equal(await p.locator('#claimBonus271').isEnabled(),true);await click('claimBonus271');
  assert.deepEqual((await balance()).slice(0,5),[640,110,2,6,50]);assert.equal(await p.locator('#claimBonus271').isDisabled(),true);
  await shot('daily-light');
  await p.evaluate(()=>{s.daily177.claimed=false;save()});await p.reload({waitUntil:'load'});await hub();await click('daily271Open');assert.equal(await p.locator('#claimDaily271').isDisabled(),true);assert.equal(await p.locator('#claimBonus271').isDisabled(),true);await back();
  await click('shop271Open');for(let i=0;i<3;i++)await click('buyHeart271');
  assert.deepEqual((await balance()).slice(0,3),[640,35,5]);assert.equal(await p.locator('#buyHeart271').isDisabled(),true);await back();
  await p.evaluate(()=>{s.hearts=2;s.coins177=24;save()});await click('shop271Open');assert.equal(await p.locator('#buyHeart271').isDisabled(),true);await back();
  await p.evaluate(()=>{s.hearts=5;s.coins177=35;save()});
  await click('chests271Open');assert.equal(await p.locator('#claimChest271_0').count(),1);assert.equal(await p.locator('#claimChest271_1').count(),0);await click('claimChest271_0');
  assert.deepEqual(await balance(),[665,50,5,6,50,[1,0]]);
  await p.evaluate(()=>{claim81(0);claim81(2)});assert.deepEqual(await balance(),[665,50,5,6,50,[1,0]]);await back();
  await click('badges271Open');assert.equal(await p.locator('.badge271').count(),16);assert(await p.locator('.earned271').count()>0);assert(await p.locator('.locked271').count()>0);await shot('badges-light');await back();
  await click('certs271Open');assert.equal(await p.locator('#certPage271 button:disabled').count(),5);await back();
  await p.evaluate(()=>{for(let i=0;i<12;i++)for(let j=0;j<5;j++){const k=i+'-'+j;if(!s.done.includes(k))s.done.push(k)}save()});
  await click('certs271Open');assert.equal(await p.locator('#certificate271_0').isEnabled(),true);assert.equal(await p.locator('#certPage271 button:disabled').count(),4);await click('certificate271_0');
  await p.locator('#certificateName271').fill('Furkat <test>');assert.equal(await p.locator('.certificateName271').innerText(),'Furkat <test>');assert.equal(await p.locator('.certificateName271 test').count(),0);
  const issued=await p.evaluate(()=>s.rewards271.certificates.A1);assert.equal(issued,await p.evaluate(()=>day()));await shot('certificate-light');
  await p.reload({waitUntil:'load'});await hub();await click('certs271Open');await click('certificate271_0');assert.equal(await p.locator('#certificateName271').inputValue(),'Furkat <test>');assert.equal(await p.evaluate(()=>s.rewards271.certificates.A1),issued);await back();await back();
  await p.evaluate(()=>{s.theme='dark';applyTheme();save()});await p.setViewportSize({width:320,height:740});await click('shop271Open');assert.equal(await p.locator('#shopPage271').count(),1);assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await shot('shop-dark');await back();
  await p.evaluate(()=>{level=0;home()});assert.equal(await p.locator('.chest180.chestReady271').count(),10);await p.locator('.chest180.chestReady271').first().click();assert.deepEqual(await balance(),[690,65,5,6,50,[1,0,2]]);
  assert.equal(await p.evaluate(()=>s.done.length),60);assert.deepEqual(errors,[]);
  console.log('PASS: real saved progress migration; old chest/daily claim preservation; once-only rewards; coins and hearts; streak and bonus; badges; certificates; narrow dark screen; map rewards.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
