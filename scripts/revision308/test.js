const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const p=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});p.setDefaultTimeout(7000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
 await p.locator('#flight285').waitFor({state:'detached',timeout:15000});
 await p.evaluate(()=>{s.hearts=1;s.xp=670;s.coins177=0;s.sound=false;save()});
 if(process.argv[3])fs.mkdirSync(process.argv[3],{recursive:true});
 const panel=p.locator('#statSheet308'),open=async k=>{await p.locator('.stat-'+k+'277').click();await panel.waitFor({state:'visible'})};
 const close=async()=>{await p.locator('#statClose308').click();await panel.waitFor({state:'detached'})};
 for(const [lang,titles] of [[0,['Hearts','Learning XP','Coins']],[1,['Дилҳо','XP-и омӯзиш','Тангаҳо']],[2,['Сердца','Опыт обучения','Монеты']]]){
  await p.evaluate(l=>{s.lang=l;save();home()},lang);
  for(const [i,k] of ['heart','xp','coin'].entries()){
   await open(k);assert.equal(await p.locator('#statTitle308').textContent(),titles[i]);
   assert.match(await p.locator('.statBalance308').textContent(),[/1\/5/,/670 XP/,/^0 /][i]);
   if(k==='heart')assert.ok(await p.locator('#statBuy308').isDisabled());
   if(k==='coin')for(const [id,n] of [['Daily',50],['Bonus',10],['Chest',15]])assert.ok((await p.locator('#stat'+id+'308').textContent()).includes('+'+n));
   if(lang===1&&process.argv[3])await p.screenshot({path:process.argv[3]+'/'+k+'.png'});
   await close();
  }
 }
 await p.evaluate(()=>{s.lang=0;s.coins177=50;save();home()});
 await open('heart');await p.locator('#statBuy308').click();assert.deepEqual(await p.evaluate(()=>[s.hearts,s.coins177,s.xp]),[2,25,670]);assert.equal(await p.locator('.statBalance308').textContent(),'2/5');await close();
 await open('xp');await p.locator('#statBadges308').click();await p.locator('#badgePage271').waitFor({state:'visible'});await panel.waitFor({state:'detached'});
 for(const [id,dest] of [['Daily','dailyPage271'],['Bonus','dailyPage271'],['Chest','chestPage271'],['Shop','shopPage271']]){
  await p.evaluate(()=>home());await open('coin');await p.locator('#stat'+id+'308').click();await p.locator('#'+dest).waitFor({state:'visible'});await panel.waitFor({state:'detached'});
 }
 await p.evaluate(()=>home());await open('heart');await p.locator('#statPractice308').click();await panel.waitFor({state:'detached'});assert.equal(await p.evaluate(()=>recovering81),true);
 await p.reload();await p.locator('#flight285').waitFor({state:'detached',timeout:15000});assert.deepEqual(await p.evaluate(()=>[s.hearts,s.coins177,s.xp]),[2,25,670]);
 await p.evaluate(()=>{s.hearts=5;save()});await open('heart');assert.ok(await p.locator('#statBuy308').isDisabled());assert.ok(await p.locator('#statPractice308').isDisabled());await p.keyboard.press('Escape');await panel.waitFor({state:'detached'});
 await p.setViewportSize({width:320,height:620});await p.locator('.stat-coin277').focus();await p.keyboard.press('Enter');await panel.waitFor({state:'visible'});assert.equal(await panel.evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);await close();
 assert.deepEqual(errors,[]);console.log('PASS three localized panels, real reward routes, heart purchase and persistence, keyboard and narrow layout');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
