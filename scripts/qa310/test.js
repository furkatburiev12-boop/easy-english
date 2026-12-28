const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const html=fs.readFileSync(process.argv[2]),server=http.createServer((req,res)=>{if(req.url!='/'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');res.end(html)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});const p=await context.newPage();p.setDefaultTimeout(10000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const url='http://127.0.0.1:'+server.address().port+'/';
 await p.route('**/*',async r=>{if(r.request().url().startsWith(url))await r.continue();else await r.abort()});
 await p.goto(url);await p.locator('#flight285').waitFor({state:'detached',timeout:15000});
 const inventory=await p.evaluate(()=>({topics:units.length,words:all.length,reading:units.filter((u,i)=>readingBank253[i]?.questions?.length>=3).length,grammar:units.filter((u,i)=>grammarBank267[i]?.questions?.length>0).length,dialog:units.filter((u,i)=>Boolean(dialogBank260[i])).length,counts:[0,12,32,52,72,92].slice(0,-1).map((i,k)=>units.slice(i,[12,32,52,72,92][k]).reduce((n,u)=>n+u.w.length,0))}));
 console.log('Packaged curriculum inventory:',JSON.stringify(inventory));
 assert.equal(inventory.topics,92);assert.equal(inventory.words,6000);assert.equal(inventory.reading,92);assert.equal(inventory.grammar,92);assert.equal(inventory.dialog,92);
 await p.evaluate(()=>{s.xp=695;s.hearts=5;s.coins177=15;s.sound=false;s.done=['0-0'];save()});
 await context.setOffline(true);
 for(const lang of [0,1,2]){
  for(const [lev,i] of [0,12,32,52,72].entries()){
   for(const task of [0,1,3,4]){
    await p.evaluate(({lang,lev,i,task})=>{s.lang=lang;chooseLevel(lev);lesson(i,task)}, {lang,lev,i,task});
    await p.locator('#app article').first().waitFor({state:'visible'});
    const status=await p.evaluate(()=>({length:document.querySelector('#app article').innerText.trim().length,heading:!!document.querySelector('#app article h2'),overflow:document.documentElement.scrollWidth>innerWidth+2}));
    assert.ok(status.length>30,JSON.stringify({lang,lev,task,status}));assert.ok(status.heading,JSON.stringify({lang,lev,task,status}));assert.ok(!status.overflow,JSON.stringify({lang,lev,task,status}));
    if(task===3)assert.ok(await p.locator('#dialog260').isVisible());
    if(task===4)assert.ok(await p.locator('#reading253').isVisible());
   }
  }
  console.log('PASS offline A1–C1 vocabulary, grammar, conversation and reading for language '+lang);
 }
 for(const width of [320,360,390,480,768]){
  await p.setViewportSize({width,height:844});await p.evaluate(()=>home());
  const fit=await p.evaluate(()=>{const brand=document.querySelector('header b.brand277'),stats=document.querySelector('#stats');return {header:brand.getBoundingClientRect().right<=stats.getBoundingClientRect().left+1,width:document.documentElement.scrollWidth<=innerWidth+2}});
  assert.ok(fit.header&&fit.width,JSON.stringify({width,fit}));
 }
 await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{s.lang=1;chooseLevel(0);vocab206()});await p.locator('#q206').fill('hello');
 await p.locator('#results206').getByText('hello',{exact:true}).first().waitFor({state:'visible'});
 await p.evaluate(()=>{home();profile()});await p.locator('#profileAvatar310').click();await p.locator('#avatar310-500').click();assert.equal(await p.evaluate(()=>s.avatar310),500);
 await p.evaluate(()=>games());await p.locator('#openBonus310').click();assert.ok(await p.locator('#bonus310-marathon').isEnabled());assert.ok(await p.locator('#bonus310-scramble').isDisabled());
 await p.locator('#bonus310-marathon').click();await p.locator('#bonusAnswer310-0').click();await p.locator('.bonusFeedback310').waitFor({state:'visible'});
 const saved=await p.evaluate(()=>[s.xp,s.hearts,s.coins177,s.done,s.avatar310]);assert.equal(saved[2],15);assert.deepEqual(saved[3],['0-0']);assert.equal(saved[4],500);
 await context.setOffline(false);await p.reload();await p.locator('#flight285').waitFor({state:'detached',timeout:15000});assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.coins177,s.done,s.avatar310]),saved);
 await p.evaluate(()=>{window.AndroidVoice={openPlay296(){},downloadAudio296(){},openPrivacy297(){},openAppPrivacy297(){},recognizeOffline220(){},finishOffline221(){},setupOffline220(){}};profile();settings229()});
 assert.equal(await p.locator('#settingsBackup229,#settingsRestore229').count(),0);assert.equal(await p.locator('#settingsUpdate229').count(),1);
 await p.locator('#settingsPrivacy297').click();assert.equal(await p.locator('#privacyBackup297').count(),0);
 assert.deepEqual(errors,[]);console.log('PASS 60 offline curriculum screens, 5 viewport widths, vocabulary search, bonus game, avatar, progress persistence, simplified Play settings.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
