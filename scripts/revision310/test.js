const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const server=http.createServer((req,res)=>{if(req.url!='/lessons.html'){res.writeHead(404);return res.end()}res.setHeader('Content-Type','text/html;charset=utf-8');fs.createReadStream(process.argv[2]+'/lessons.html').pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'}),p=await context.newPage();p.setDefaultTimeout(7000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');await p.locator('#flight285').waitFor({state:'detached',timeout:15000});
 await p.evaluate(()=>{s.hearts=5;s.xp=670;s.coins177=15;s.done=['0-0'];s.sound=false;save();window.AndroidVoice={checkAppUpdates225:()=>window.checked310=true,resetLessons:()=>{throw Error('Restore must not run')}}});
 for(const [lang,rank] of [[0,'Active Learner'],[1,'Омӯзандаи фаъол'],[2,'Активный ученик']]){
  await p.evaluate(l=>{s.lang=l;save();profile();settings229()},lang);
  assert.equal(await p.locator('#settingsBackup229,#settingsRestore229').count(),0);
  assert.equal(await p.locator('#settingsUpdate229').count(),1);
  await p.locator('#settingsUpdate229').click();assert.equal(await p.evaluate(()=>window.checked310),true);
  await p.evaluate(()=>profile());assert.ok((await p.locator('.profileRank310').textContent()).includes(rank));
  await p.locator('.stat-xp277').click();assert.ok((await p.locator('#statSheet308 .rankName310').textContent()).includes(rank));
  await p.locator('#statBadges308').click();await p.locator('#badgePage271').waitFor({state:'visible'});
  assert.equal(await p.locator('.rankRow310').count(),6);
  await p.locator('#avatarsFromRank310').click();await p.locator('#avatarPage310').waitFor({state:'visible'});
  assert.ok(await p.locator('#avatar310-500').isEnabled());assert.ok(await p.locator('#avatar310-1000').isDisabled());
  await p.locator('#avatar310-500').click();assert.equal(await p.locator('#avatar310-500').getAttribute('aria-pressed'),'true');assert.equal(await p.evaluate(()=>s.avatar310),500);
 }
 await p.evaluate(()=>{delete window.AndroidVoice});
 await p.evaluate(()=>{s.lang=0;save();games()});await p.locator('#openBonus310').click();
 assert.ok(await p.locator('#bonus310-marathon').isEnabled());assert.ok(await p.locator('#bonus310-scramble').isDisabled());
 await context.setOffline(true);
 await p.locator('#bonus310-marathon').click();await p.locator('#bonusRound310').waitFor({state:'visible'});
 for(let i=0;i<10;i++){
  const j=await p.evaluate(()=>{const tr=document.querySelector('.bonusPrompt310').textContent,buttons=[...document.querySelectorAll('.bonusOptions310 button')];return buttons.findIndex(b=>all.some(w=>w[0]===b.textContent&&w[1]===tr))});
  assert.ok(j>=0);await p.locator('#bonusAnswer310-'+j).click();assert.match(await p.locator('.bonusFeedback310').textContent(),/\+5 XP/);await p.locator('#bonusNext310').click();
 }
 assert.ok((await p.locator('#bonusRound310').textContent()).includes('10/10'));assert.equal(await p.evaluate(()=>s.xp),720);
 await p.locator('#bonusDone310').click();await p.evaluate(()=>{s.xp=1000;save();games()});await p.locator('#openBonus310').click();await p.locator('#bonus310-scramble').click();
 const answer=await p.evaluate(()=>{const tr=document.querySelector('.bonusPrompt310').textContent,letters=document.querySelector('.bonusLetters310').textContent.replace(/\s/g,'').toLowerCase().split('').sort().join('');return all.find(w=>w[1]===tr&&w[0].toLowerCase().split('').sort().join('')===letters)?.[0]});
 assert.ok(answer);await p.locator('#bonusInput310').fill(answer);await p.locator('#bonusCheck310').click();assert.match(await p.locator('.bonusFeedback310').textContent(),/\+5 XP/);
 await p.locator('#bonusNext310').click();await p.locator('#bonusInput310').fill('notawordxyz');await p.locator('#bonusCheck310').click();assert.match(await p.locator('.bonusFeedback310').textContent(),/✗/);
 assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.coins177,s.done,s.avatar310]),[1005,4,15,['0-0'],500]);
 await context.setOffline(false);await p.reload();await p.locator('#flight285').waitFor({state:'detached',timeout:15000});
 assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.coins177,s.done,s.avatar310]),[1005,4,15,['0-0'],500]);
 await p.evaluate(()=>profile());assert.ok((await p.locator('.profileRank310').textContent()).includes('🦉'));
 await p.setViewportSize({width:320,height:640});await p.locator('.stat-xp277').click();assert.equal(await p.locator('#statSheet308').evaluate(e=>e.scrollWidth<=e.clientWidth+1),true);
 assert.deepEqual(errors,[]);console.log('PASS simplified settings, three languages, six ranks, avatar lock and persistence, both offline games, existing balances and lesson progress');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
