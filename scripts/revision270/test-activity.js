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
  await p.evaluate(()=>{s.lang=1;s.hearts=5;s.xp=100;s.done=[];s.sound=false;s.theme='light';applyTheme();level=0;home()});
  // No changes on the road or settings. The actual Games controls remain functional.
  assert.equal(await p.locator('.activity270').count(),0);
  await p.evaluate(()=>games());await p.locator('.gameMenu270').waitFor();
  assert(await p.locator('.gameCard270').count()>=8);await shot('games-light');
  await p.locator('#grammarGame267').click();assert.equal(await p.locator('#grammarMenu267.activity270').count(),1);
  await p.locator('.grammarTopic267[data-topic="0"]').click();await p.locator('#grammarQuiz267.quiz270').waitFor();
  assert.equal(await p.locator('#grammarPrompt267.prompt270').count(),1);assert.equal(await p.locator('#grammarProgress267').count(),1);
  await shot('grammar-light');
  await p.evaluate(()=>{const q=grammarSession267.questions[0];Array.from(document.querySelectorAll('#grammarAnswers267 button')).find(b=>b.textContent!==q.answer).click()});
  assert.equal(await p.locator('#grammarFeedback267.feedbackBad270').count(),1);
  assert.equal(await p.locator('#grammarNext267.primary270').isVisible(),true);await shot('wrong-feedback-light');
  await p.locator('#grammarNext267').click();assert.equal(await p.evaluate(()=>grammarSession267.pos),1);
  await p.locator('#back259').click();await p.locator('#back259').click();
  // Legacy translation: correct option, reward cue, progress, XP and real feedback.
  await p.evaluate(()=>{home();lesson(0,2)});await p.locator('#legacyProgress270').waitFor();
  assert.equal(await p.locator('#legacyProgress270').evaluate(x=>x.value),0);
  await p.evaluate(()=>{const correct=pool[pos][s.lang||1];Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent===correct).click()});
  assert.equal(await p.locator('#choices .selectedGood270').count(),1);
  assert.equal(await p.locator('#feedback.feedbackGood270').innerText(),'✓ +5 XP');
  assert.equal(await p.locator('#legacyProgress270').evaluate(x=>x.value),1);assert.equal(await p.evaluate(()=>s.xp),105);
  assert.equal(await p.locator('#answerCue270.cueGood270').count(),1);await shot('correct-feedback-light');
  // Complete all remaining questions without changing the underlying grading or XP.
  for(let n=1;n<6;n++){
   await p.locator('#next').click();
   await p.evaluate(()=>{const correct=pool[pos][s.lang||1];Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent===correct).click()});
  }
  await p.locator('#next').click();
  await p.locator('#completed270').waitFor();
  assert.equal(await p.locator('#lessonEarned270').innerText(),'+10 XP');
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done]),[140,5,['0-2']]);
  await shot('completion-light');await p.locator('#continue270').click();assert.equal(await p.locator('.gardenMap268').count(),1);
  // A repeated vocabulary completion records no duplicate XP.
  await p.evaluate(()=>lesson(0,0));assert(await p.locator('.activity270 .word').count()>0);
  await p.locator('#finish').click();assert.equal(await p.locator('#lessonEarned270').innerText(),'+10 XP');
  await p.locator('#continue270').click();
  await p.evaluate(()=>lesson(0,0));await p.locator('#finish').click();
  assert.match(await p.locator('#lessonEarned270').innerText(),/Қаблан/);assert.deepEqual(await p.evaluate(()=>[s.xp,s.done]),[150,['0-2','0-0']]);await p.locator('#continue270').click();
  // Conversation stays interactive and its existing stop controls are present.
  await p.evaluate(()=>{s.theme='dark';applyTheme();lesson(0,3)});assert.equal(await p.locator('#dialog260.activity270').count(),1);assert.equal(await p.locator('#dialogStop260').count(),1);
  await shot('conversation-dark');
  await p.locator('#dialogComplete260').click();assert.equal(await p.locator('#lessonEarned270').innerText(),'+10 XP');await p.locator('#continue270').click();
  // Dark quiz view and match-game progress.
  await p.evaluate(()=>{games();grammarMenu267()});await p.locator('#grammarLevel267').selectOption('3');await p.locator('.grammarTopic267[data-topic="52"]').click();
  assert.equal(await p.locator('body.light').count(),0);await shot('grammar-dark');await p.locator('#back259').click();await p.locator('#back259').click();
  await p.evaluate(()=>match());assert.equal(await p.locator('#matchProgress270').evaluate(el=>el.max),4);
  await p.locator('#back259').click();
  // Motion preference controls the new feedback cue. Actual test scoring stays the same.
  await p.evaluate(()=>{localStorage.setItem('motion190','off');start('translate')});await p.evaluate(()=>{const correct=pool[pos][s.lang||1];Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent===correct).click()});
  assert.equal(await p.locator('#answerCue270').evaluate(b=>getComputedStyle(b).animationName),'none');await shot('translation-dark');
  await p.locator('#back259').click();await p.evaluate(()=>home());
  assert.equal(await p.locator('.activity270').count(),0);
  assert.deepEqual(errors,[]);
  console.log('PASS light and dark cards, correct/wrong feedback, actual XP, legacy progress, repeat protection, completion recap, conversation controls, match progress and navigation.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
