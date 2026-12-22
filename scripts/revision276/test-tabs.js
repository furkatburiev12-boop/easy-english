const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{
 const updated=path.resolve(process.argv[2]),base=path.resolve(process.argv[3]),preview=process.argv[4];
 const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost');const file=path.join(url.pathname.startsWith('/base/')?base:updated,'lessons.html');res.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream(file).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1,reducedMotion:'reduce'}),old=await browser.newPage({viewport:{width:393,height:850},reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));old.on('pageerror',e=>errors.push(e.message));
  const url='http://127.0.0.1:'+server.address().port;
  await Promise.all([p.goto(url+'/next/lessons.html'),old.goto(url+'/base/lessons.html')]);
  const setup=async(page,lang,theme,width)=>{await page.setViewportSize({width,height:850});await page.evaluate(([l,t])=>{s.lang=l;s.theme=t;s.xp=635;s.hearts=3;s.done=['0-0','0-1'];s.saved=['hello'];s.sound=false;vl206=-1;vt206=-1;vs206=false;vp206=0;applyTheme();home()},[lang,theme])};
  const shot=async(name)=>{if(preview){fs.mkdirSync(preview,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(preview,name+'.png'),animations:'disabled'})}};
  const controls=page=>page.evaluate(()=>Array.from(document.querySelectorAll('main article > button'),b=>({id:b.id,call:b.getAttribute('onclick')||'',label:b.getAttribute('aria-label')||b.textContent.trim()})).sort((x,y)=>JSON.stringify(x).localeCompare(JSON.stringify(y))));
  const vocabContent=page=>page.evaluate(()=>Array.from(document.querySelectorAll('#results206>section'),x=>x.textContent.trim()));
  async function fits(kind){
   await p.locator('.tab-'+kind+'276').waitFor();
   assert.equal(await p.locator('.tabHero276').count(),1);
   const geometry=await p.evaluate(()=>{
    const article=document.querySelector('.tabDecor276'),hero=article.querySelector('.tabHero276'),h=hero.querySelector('h2'),art=hero.querySelector('.tabArt276');
    const r=hero.getBoundingClientRect(),t=h.getBoundingClientRect(),a=art.getBoundingClientRect();
    return {pageFits:document.documentElement.scrollWidth<=innerWidth+1,heroFit:t.left>=r.left&&t.right<=a.left+1&&t.bottom<=r.bottom,controls:Array.from(article.querySelectorAll('button,input,select')).filter(x=>!x.hidden&&x.getBoundingClientRect().width>0).every(x=>x.getBoundingClientRect().width<=article.getBoundingClientRect().width+1),width:innerWidth,kind:article.className};
   });assert(geometry.pageFits&&geometry.heroFit&&geometry.controls,JSON.stringify(geometry));
  }
  for(const [lang,theme,width] of [[1,'light',393],[2,'dark',320],[0,'light',480]]){
   await Promise.all([setup(p,lang,theme,width),setup(old,lang,theme,width)]);
   for(const page of [p,old])await page.evaluate(()=>games());
   await fits('games');assert(await p.locator('.tile276').count()>=8);
   assert.deepEqual(await controls(p),await controls(old),'game labels, IDs and handlers must be preserved');
   await shot('games-'+theme+'-'+lang);
   await p.locator('#grammarGame267').click();await p.locator('#grammarLevel267').waitFor();await p.locator('#back259').click();await fits('games');
   await p.locator('#listeningGame266').click();await p.locator('#back259').click();await fits('games');
   await p.locator('#gamesReview273').click();await p.locator('#reviewDashboard273').waitFor();await p.locator('#back259').click();await fits('games');
   for(const page of [p,old])await page.evaluate(()=>vocab206());
   await fits('vocab');assert.deepEqual(await vocabContent(p),await vocabContent(old),'all visible dictionary examples and vocabulary preserved');
   await shot('vocabulary-'+theme+'-'+lang);
   const sample=await old.locator('#results206 .word b').first().textContent();
   for(const page of [p,old])await page.locator('#q206').fill(sample.trim());
   assert.deepEqual(await vocabContent(p),await vocabContent(old));assert(await p.locator('#results206>section').count()>0);
   const star=p.locator('#results206 .word button[aria-pressed]').first(),val=await star.getAttribute('aria-pressed');await star.click();assert.notEqual(await star.getAttribute('aria-pressed'),val);await star.click();assert.equal(await star.getAttribute('aria-pressed'),val);
   for(const page of [p,old]){
    await page.locator('#q206').fill('');
    await page.locator('#filters206 select').first().selectOption('1');
   }
   assert.deepEqual(await vocabContent(p),await vocabContent(old),'level filter');
   for(const page of [p,old])await page.locator('#filters206 button').click();
   assert.deepEqual(await vocabContent(p),await vocabContent(old),'saved-only filter');
   for(const page of [p,old])await page.locator('#filters206 button').click();
   for(const page of [p,old])await page.evaluate(()=>profile());
   await fits('profile');assert.deepEqual(await controls(p),await controls(old),'profile controls preserved');
   assert((await p.locator('.xp276').textContent()).includes('635'));assert.equal(await p.locator('.profileProgress276').getAttribute('value'),'2');
   await shot('profile-'+theme+'-'+lang);
   await p.locator('#openSettings229').click();await p.locator('#settingsGroups229').waitFor();await p.locator('#back259').click();await fits('profile');
   await p.locator('#openRewards271').click();await p.locator('#rewardHub271').waitFor();await p.locator('#back259').click();await fits('profile');
   assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done.slice(),s.saved.slice()]),[635,3,['0-0','0-1'],['hello']]);
  }
  assert.deepEqual(errors,[]);
  console.log('PASS: 9 real root tab layouts in all 3 languages, light/dark and narrow screens; original game controls, vocabulary and translations, search, level/saved filters and bookmarks, settings, rewards, Back and saved progress preserved.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
