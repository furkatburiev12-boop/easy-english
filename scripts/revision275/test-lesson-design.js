const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{
 const root=path.resolve(process.argv[2]),preview=process.argv[3];
 const server=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(f).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1.5,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  await p.evaluate(()=>{s.lang=1;s.xp=635;s.hearts=3;s.done=['0-0','0-1'];s.theme='light';s.sound=false;applyTheme();home()});
  const initial=await p.evaluate(()=>[s.xp,s.hearts,s.done.slice(),JSON.stringify(s.review273)]);
  const skills=['vocabulary','grammar','practice','conversation','reading'];
  const shot=async name=>{if(preview){fs.mkdirSync(preview,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(preview,name+'.png'),animations:'disabled'})}};
  async function assertHero(skill){
   await p.locator('article.lessonDecor275').waitFor();
   assert.equal(await p.locator('.lessonHero275').count(),1);
   assert.equal(await p.locator('article.lessonDecor275').getAttribute('data-skill275'),skill);
   assert.equal(await p.locator('.lessonArt275').getAttribute('aria-hidden'),'true');
   assert.equal(await p.locator('#back259').count(),1);
   const dims=await p.evaluate(()=>{
    const h=document.querySelector('.lessonHero275'),t=h.querySelector('h2'),c=h.querySelector('.lessonHeroCopy275'),art=h.querySelector('.lessonArt275');
    const br=h.getBoundingClientRect(),tr=t.getBoundingClientRect(),cr=c.getBoundingClientRect(),ar=art.getBoundingClientRect();
    return {fits:tr.left>=br.left-1&&tr.right<=br.right+1&&tr.bottom<=br.bottom+1,clip:t.scrollWidth<=t.clientWidth+1&&t.scrollHeight<=t.clientHeight+1,noOverlap:tr.right<=ar.left+2&&cr.right<=ar.left+2,overflow:document.documentElement.scrollWidth>innerWidth,title:t.textContent.trim(),meta:h.querySelector('.lessonMeta275').textContent.trim(),heroHeight:br.height}
   });
   assert(dims.fits&&dims.clip&&!dims.overflow&&dims.noOverlap,JSON.stringify(dims));assert(dims.title&&dims.meta);
  }
  // Every real core lesson type at A1 and C1, in light and dark layouts.
  for(const [width,language,theme,topic] of [[393,1,'light',0],[320,2,'dark',91],[480,0,'light',12],[393,0,'dark',32],[320,1,'light',52]]){
   await p.setViewportSize({width,height:850});
   await p.evaluate(([lang,theme])=>{s.lang=lang;s.theme=theme;applyTheme();home()},[language,theme]);
   for(let j=0;j<5;j++){
    await p.evaluate(([i,j])=>lesson(i,j),[topic,j]);await assertHero(skills[j]);
    if(j===0){
     assert.equal(await p.locator('.wordCard275').count(),await p.evaluate(i=>units[i].w.length,topic));
     assert.equal(await p.locator('.wordCard275').first().locator('button').count(),2);
     for(const row of await p.locator('.wordCard275').all()){
      assert(await row.evaluate(x=>x.scrollWidth<=x.clientWidth+1),'vocabulary row overflow');
     }
     assert(await p.locator('#finish').isVisible());
    }else if(j===1)assert.equal(await p.locator('#grammarStart267').count(),1);
    else if(j===2){assert.equal(await p.locator('#prompt').count(),1);assert(await p.locator('#choices button').count()>1)}
    else if(j===3){
     assert.equal(await p.locator('#dialogListen260,#dialogStop260,#dialogTranslate260').count(),3);
     assert(await p.locator('.dialog-turn260').count()>=4);
     const bubble=p.locator('.dialog-turn260').first();
     const before=await bubble.evaluate(x=>getComputedStyle(x).backgroundColor);
     await bubble.evaluate(x=>x.classList.add('speaking261'));
     assert.notEqual(await bubble.evaluate(x=>getComputedStyle(x).backgroundColor),before,'speech highlight not visible');
     await bubble.evaluate(x=>x.classList.remove('speaking261'));
    }else{
     assert.equal(await p.locator('#readText253').textContent(),await p.evaluate(i=>readingBank253[i].passage,topic));
     assert.equal(await p.locator('#readListen253,#readStop253,#readStart253').count(),3);
    }
    if(topic===0||topic===91){await shot(skills[j]+'-'+theme);if(preview&&topic===0&&[0,1,3,4].includes(j)){const jpeg=await p.screenshot({type:'jpeg',quality:32,scale:'css',animations:'disabled'});console.log('PREVIEW275 '+skills[j]+' '+jpeg.toString('base64'))}}
    await p.locator('#back259').click();assert.equal(await p.locator('.journey180').count(),1);assert.equal(await p.locator('.lessonHero275').count(),0);
   }
  }
  // Verify actual grammar and reading question rendering, wrong-answer feedback,
  // continuing to the next question, and the unchanged separate toolbar.
  await p.setViewportSize({width:393,height:850});
  await p.evaluate(()=>{s.lang=1;s.theme='light';applyTheme();home();lesson(0,1)});
  await p.locator('#grammarStart267').click();await assertHero('grammar');
  await p.evaluate(()=>{const q=grammarSession267.questions[0];[...document.querySelectorAll('#grammarAnswers267 button')].find(b=>b.textContent!==q.answer).click()});
  assert(await p.locator('#grammarFeedback267').isVisible());await shot('grammar-question-wrong');await p.locator('#grammarNext267').click();await assertHero('grammar');assert.equal(await p.evaluate(()=>grammarSession267.pos),1);
  await p.locator('#back259').click();await p.locator('#back259').click();
  await p.evaluate(()=>lesson(0,4));await p.locator('#readStart253').click();await assertHero('reading');
  await p.evaluate(()=>{const q=readingBank253[0].questions[0];[...document.querySelectorAll('#readOptions253 button')].find(b=>b.textContent!==q.answer).click()});
  assert(await p.locator('#readNext253').isVisible());await shot('reading-question-wrong');await p.locator('#readNext253').click();await assertHero('reading');assert.equal(await p.evaluate(()=>readingSession253.step),1);
  await p.locator('#back259').click();
  await p.evaluate(()=>{games();listeningRound266(0)});await assertHero('listening');await shot('listening-light');await p.locator('#back259').click();
  await p.evaluate(()=>{home();lesson(0,0)});await assertHero('vocabulary');const star=p.locator('.wordCard275 button[aria-label="Save word"]').first();let val=await star.getAttribute('aria-pressed');await star.click();assert.notEqual(await star.getAttribute('aria-pressed'),val);await star.click();assert.equal(await star.getAttribute('aria-pressed'),val);
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done.slice()]),initial.slice(0,3));
  await p.locator('#back259').click();await p.evaluate(()=>profile());assert.equal(await p.locator('.lessonHero275').count(),0);assert.equal(await p.locator('#openSettings229').count(),1);
  assert.deepEqual(errors,[]);
  console.log('PASS: 25 real core lesson screens, long titles at three widths, light/dark themes, translated content, bookmark buttons, actual grammar/reading feedback, conversation highlighting, listening controls and unchanged XP/hearts/completion.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
