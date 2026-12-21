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
  await p.evaluate(()=>{s.lang=1;s.xp=300;s.hearts=5;s.done=['0-0'];s.sound=false;s.theme='light';applyTheme();delete s.review273;s.mistakes=[all[0][0]];save()});
  await p.reload();
  const state=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('easyEnglish')));
  assert.equal((await state()).review273.items.length,1);
  assert.equal((await state()).review273.items[0].category,'vocabulary');
  // Actual game wrong answer: old tracking still works, new entry remembers exact question.
  await p.evaluate(()=>{games();start('translate',0);const w=pool[pos],bad=[...document.querySelectorAll('#choices button')].find(b=>b.textContent!==w[s.lang]);bad.click()});
  let st=await state();assert.equal(st.review273.items.length,2);assert.equal(st.hearts,4);
  const vocab=st.review273.items.at(-1);assert.equal(vocab.category,'vocabulary');assert(vocab.options.includes(vocab.answer));
  // Actual grammar quiz: choice question saved immediately.
  await p.evaluate(()=>{games();grammarRound267(0)});
  await p.evaluate(()=>{const q=grammarBank267[0].questions[0];[...document.querySelectorAll('#grammarAnswers267 button')].find(b=>b.textContent!==q.answer).click()});
  st=await state();assert.equal(st.review273.items.length,3);assert.equal(st.review273.items.at(-1).category,'grammar');
  const gram=st.review273.items.at(-1);
  // Wrong repeated answer is deduplicated.
  await p.evaluate(()=>{games();grammarRound267(0);const q=grammarBank267[0].questions[0];[...document.querySelectorAll('#grammarAnswers267 button')].find(b=>b.textContent!==q.answer).click()});
  assert.equal((await state()).review273.items.length,3);
  // Actual reading quiz.
  await p.evaluate(()=>{home();lesson(0,4)});
  await p.locator('#readStart253').click();
  await p.evaluate(()=>{const q=readingBank253[0].questions[0];[...document.querySelectorAll('#readOptions253 button')].find(b=>b.textContent!==q.answer).click()});
  st=await state();assert.equal(st.review273.items.length,4);assert.equal(st.review273.items.at(-1).category,'reading');assert(st.review273.items.at(-1).passage);
  // Real listening question: bypass audio hardware only, not the grader. Recording is tested in the existing listening suite.
  await p.evaluate(()=>{games();listeningRound266(0);listeningSession266.heard=true;listeningStatus266(listeningSession266)});
  await p.locator('#listenStart266').click();
  await p.evaluate(()=>{const q=readingBank253[0].questions[0];[...document.querySelectorAll('#listenAnswers266 button')].find(b=>b.textContent!==q.answer).click()});
  st=await state();assert.equal(st.review273.items.length,5);assert.equal(st.review273.items.at(-1).category,'listening');assert.equal(st.review273.items.at(-1).audioUnit,0);
  // Actual sentence-builder game.
  await p.evaluate(()=>{games();start('sentence');const right=units[pos%12].example.split(' ');const buttons=[...document.querySelectorAll('#choices button')];const first=buttons.find(b=>b.textContent!==right[0]);first.click();buttons.filter(b=>b!==first).forEach(b=>b.click())});
  st=await state();assert.equal(st.review273.items.length,6);assert.equal(st.review273.items.at(-1).category,'sentence');
  // Reload retains all mistakes and original progress.
  await p.reload();st=await state();assert.equal(st.review273.items.length,6);assert.equal(st.xp,300);assert.deepEqual(st.done,['0-0']);
  await p.evaluate(()=>profile());await p.locator('#profileReview273').click();await p.locator('#reviewDashboard273').waitFor();
  assert.equal(await p.locator('#back259').count(),1);
  assert.equal(await p.locator('[data-category="all"] strong').textContent(),'6');
  if(preview){fs.mkdirSync(preview,{recursive:true});await p.screenshot({path:path.join(preview,'dashboard.png')})}
  // Review incorrect still retains the question and does not affect hearts/XP.
  await p.locator('[data-category="grammar"]').click();await p.locator('#startReview273').click();
  await p.evaluate(answer=>[...document.querySelectorAll('#reviewAnswers273 button')].find(b=>b.textContent!==answer).click(),gram.answer);
  assert.equal((await state()).review273.items.length,6);
  assert.equal((await state()).hearts,st.hearts);assert.equal((await state()).xp,st.xp);
  await p.locator('#nextReview273').click();await p.locator('#reviewDone273').click();
  // Correct answer removes exactly that entry, immediately, with no points farming.
  await p.locator('#startReview273').click();
  await p.evaluate(answer=>[...document.querySelectorAll('#reviewAnswers273 button')].find(b=>b.textContent===answer).click(),gram.answer);
  let after=await state();assert.equal(after.review273.items.length,5);assert.equal(after.review273.corrected,1);assert.equal(after.hearts,st.hearts);assert.equal(after.xp,st.xp);
  if(preview)await p.screenshot({path:path.join(preview,'corrected.png')});
  await p.locator('#nextReview273').click();await p.locator('#reviewDone273').click();
  assert(await p.locator('#startReview273').isDisabled());
  // Back and language changes.
  await p.locator('#back259').click();await p.locator('#profileReview273').waitFor();
  await p.evaluate(()=>{s.lang=2;games()});await p.locator('#gamesReview273').click();
  assert.match(await p.locator('#reviewDashboard273 h2').textContent(),/ошибками/);
  await p.locator('[data-category="sentence"]').click();await p.locator('#startReview273').click();
  const item=after.review273.items.find(x=>x.category==='sentence');
  await p.evaluate(tokens=>{for(const token of tokens){[...document.querySelectorAll('.reviewOrder273:nth-child(2) button')].find(b=>!b.disabled&&b.textContent===token).click()}},item.tokens);
  await p.locator('#reviewCheck273').click();
  assert.equal((await state()).review273.items.length,4);
  await p.locator('#back259').click();
  await p.locator('[data-category="listening"]').click();await p.locator('#startReview273').click();
  assert.equal(await p.locator('#listenPlay266').count(),1);
  assert.equal(await p.locator('#listenStop266').count(),1);
  await p.locator('#back259').click();assert.equal(await p.evaluate(()=>listeningSession266===null),true);
  await p.setViewportSize({width:320,height:700});await p.evaluate(()=>{s.theme='dark';s.lang=0;applyTheme();games()});await p.locator('#gamesReview273').click();
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  assert.deepEqual(errors,[]);
  console.log('PASS: legacy migration, real vocabulary/grammar/reading/listening/sentence graders, deduplication, persistence, retry, correction, result, navigation, translations, narrow screen and unchanged XP/hearts.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
