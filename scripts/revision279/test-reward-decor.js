const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{
 const root=path.resolve(process.argv[2]),preview=process.argv[3];
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream(path.join(root,'lessons.html')).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
  const shot=async name=>{if(preview){fs.mkdirSync(preview,{recursive:true});await p.screenshot({path:path.join(preview,name+'.png'),animations:'disabled'})}};
  const balance=()=>p.evaluate(()=>[s.xp,s.coins177,s.hearts,s.done.slice(),s.chests.slice()]);
  const click=id=>p.locator('#'+x.id).evaluate(x=>{if(x.disabled)throw new Error('Disabled control: '+x.id);x.click()}),back=()=>click('back259');
  const hub=async()=>{await p.evaluate(()=>profile());await click('openRewards271');await p.locator('#rewardHub271.rewardDecor279').waitFor()};
  async function verifyArt(selector){
   const info=await p.locator(selector).evaluateAll(nodes=>nodes.map(n=>({kind:n.className,count:n.querySelectorAll('.awardPiece279').length,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height,aria:n.getAttribute('aria-hidden')})));
   assert(info.length&&info.every(a=>a.count===5&&a.width>=37&&a.height>=37&&a.aria==='true'),JSON.stringify(info));
  }
  await p.evaluate(()=>{s.lang=1;s.theme='light';s.xp=635;s.hearts=2;s.coins177=40;s.done=Array.from({length:10},(_,i)=>Math.floor(i/5)+'-'+i%5);s.chests=[1];s.sound=false;applyTheme();level=0;home()});
  const before=await balance();
  assert.equal(await p.locator('.chest279[data-chest279="ready"]').count(),1);
  assert.equal(await p.locator('.chest279[data-chest279="opened"]').count(),1);
  assert.equal(await p.locator('.chest279[data-chest279="locked"]').count(),10);
  assert(await p.locator('.chest279[data-chest279="ready"]').isEnabled());
  assert(await p.locator('.chest279[data-chest279="opened"]').isDisabled());
  await verifyArt('.chest279 .awardArt279');
  // Wait for the map's saved-scroll restoration, then scroll the window, not its clipped scenery containers.
  await p.waitForTimeout(350);
  await p.locator('.chest279[data-chest279="ready"]').evaluate(x=>{const r=x.getBoundingClientRect();window.scrollTo({top:window.scrollY+r.top+r.height/2-innerHeight*.62,behavior:'instant'})});
  await p.waitForTimeout(150);
  await shot('map-ready-chest');
  const chest=await p.locator('.chest279[data-chest279="ready"]').evaluate(x=>{const r=x.getBoundingClientRect(),cx=r.x+r.width/2,cy=r.y+r.height/2;return {cx,cy,hit:x.contains(document.elementFromPoint(cx,cy)),rect:r.toJSON()}});
  assert(chest.hit,JSON.stringify(chest));await p.locator('.chest279[data-chest279="ready"]').evaluate(x=>x.click());
  await p.waitForFunction(()=>s.xp===660);
  assert.deepEqual(await balance(),[660,55,2,before[3],[1,0]]);
  assert.equal(await p.locator('.chest279[data-chest279="opened"]').count(),2);
  await p.evaluate(()=>claim81(0));assert.equal((await balance())[0],660);
  await p.evaluate(()=>lesson(2,0));await click('finish');await p.locator('#completed270 .resultStage279').waitFor();
  assert.equal(await p.locator('#completed270 .resultStage279').getAttribute('data-result-art279'),'trophy');
  assert.equal(await p.locator('#lessonEarned270').textContent(),'+10 XP');
  assert.equal((await balance())[0],670);assert((await balance())[3].includes('2-0'));await verifyArt('#completed270 .awardArt279');await shot('lesson-complete');await click('continue270');
  await p.evaluate(()=>lesson(2,0));await click('finish');assert.equal((await balance())[0],670);
  assert(!(await p.locator('#lessonEarned270').textContent()).includes('+10'));await click('continue270');
  // Real incomplete-score result: it must not display a perfect-score trophy.
  await p.evaluate(()=>{lesson(0,1)});await click('grammarStart267');
  for(let n=0;n<6;n++){
   await p.evaluate(n=>{
    const session=grammarSession267,q=session.questions[n];
    if(q.kind==='type'){const input=document.getElementById('grammarInput267');input.value=q.answer;input.closest('form').requestSubmit()}
    else if(q.kind==='order'){for(const k of q.tokens.map((_,k)=>k))document.querySelector('#grammarWordBank267 button[data-word-index="'+k+'"]').click();document.getElementById('grammarCheckOrder267').click()}
    else{const value=n===0?q.options.find(x=>x!==q.answer):q.answer;[...document.querySelectorAll('#grammarAnswers267 button')].find(x=>x.textContent===value).click()}
   },n);
   await click('grammarNext267');
  }
  assert.match(await p.locator('#grammarScore267').textContent(),/^5 \/ 6/);
  await p.locator('.resultStage279').waitFor();assert.equal(await p.locator('.resultStage279').getAttribute('data-result-art279'),'medal');await shot('quiz-partial');
  assert.equal((await balance())[0],670);
  await hub();await verifyArt('#rewardHub271 .rewardHero279 .awardArt279,#rewardHub271 .rewardTile271 .awardArt279');
  assert.equal(await p.locator('.rewardTile271').count(),5);await shot('reward-hub');
  await click('badges271Open');await verifyArt('.badge271 .awardArt279');
  assert.equal(await p.locator('.badge271').count(),16);assert(await p.locator('.earned271').count()>0);assert(await p.locator('.locked271').count()>0);await shot('badge-gallery');await back();
  await click('certs271Open');assert.equal(await p.locator('#certPage271 button:disabled').count(),5);await back();
  await p.evaluate(()=>{s.done=Array.from({length:60},(_,i)=>Math.floor(i/5)+'-'+i%5);save()});
  await click('certs271Open');await click('certificate271_0');await verifyArt('.certificateSeal271 .awardArt279');
  assert.equal(await p.locator('.certificateLevel271').textContent(),'A1');
  await p.locator('#certificateName271').fill('Furkat');assert.equal(await p.locator('.certificateName271').textContent(),'Furkat');
  assert((await p.locator('.certificate271 small').textContent()).includes('расмии забонӣ нест'));await shot('certificate-light');await back();await back();
  await click('chests271Open');await verifyArt('.rewardChestHeading279 .awardArt279');await shot('reward-chests');await back();
  for(const [lang,theme,width] of [[2,'dark',320],[0,'light',480]]){
   await p.setViewportSize({width,height:800});await p.evaluate(([l,t])=>{s.lang=l;s.theme=t;applyTheme();home()},[lang,theme]);await hub();
   const check=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('.rewardHero279')].every(x=>{const r=x.getBoundingClientRect(),h=x.querySelector('h2').getBoundingClientRect(),a=x.querySelector('.awardArt279').getBoundingClientRect();return h.right<=a.left+1&&h.bottom<=r.bottom&&a.right<=r.right})));
   await check();await shot('reward-hub-'+theme+'-'+lang);
   await click('badges271Open');await check();await shot('badge-gallery-'+theme);await back();
   await click('certs271Open');await click('certificate271_0');await check();await back();await back();
  }
  await p.emulateMedia({reducedMotion:'no-preference'});
  await p.evaluate(()=>{document.querySelector('.celebrateBurst279')?.remove();localStorage.setItem('motion190','off');celebrate()});
  assert.equal(await p.locator('.celebrateBurst279').count(),0);
  await p.evaluate(()=>{localStorage.setItem('motion190','on');celebrate()});
  assert.equal(await p.locator('.celebrateBurst279 .burstPiece279').count(),12);await p.locator('.celebrateBurst279').waitFor({state:'detached',timeout:2500});
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>celebrate());assert.equal(await p.locator('.celebrateBurst279').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS: decorated real completion and mixed-score results; all chest states and once-only rewards; reward tiles, 16 badge cards, certificates, three languages, theme/width layouts and motion settings.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
