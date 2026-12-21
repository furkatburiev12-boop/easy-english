const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{
 const root=path.resolve(process.argv[2]),server=http.createServer((req,res)=>{
  const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:785}}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  await p.evaluate(()=>{s.lang=1;s.hearts=2;s.xp=100;s.done=['0-0','12-3'];s.sound=false;s.grammarBest267={};home()});
  // Every theory lesson must keep its original sections while replacing the old exercise card.
  const checked=await p.evaluate(()=>{
   const passed=[];
   for(let i=0;i<92;i++){
    lesson(i,1);
    const article=app.querySelector('article');
    if(!article||!article.querySelector('#grammarStart267')||article.querySelector('.grammarChoice194')||article.querySelector('#grammarFinish194')||article.querySelectorAll('h3').length<4||article.querySelectorAll('p').length<5||!article.textContent.includes(grammarBank267[i].title))throw Error('Missing theory or new activity '+i);
    passed.push(i);
   }
   return passed;
  });
  assert.equal(checked.length,92);
  await p.locator('#back259').click();assert.equal(await p.locator('#navigation259').count(),0);
  console.log('PASS all 92 original theory screens and practice entry points');
  async function answerRound(wrongFirst,wrongLast=false){
   for(let n=0;n<6;n++){
    await p.evaluate(({n,wrongFirst,wrongLast})=>{
     const session=grammarSession267,q=session.questions[n];if(session.pos!==n)throw Error('Incorrect question index');
     if(q.kind==='type'){
      const input=document.getElementById('grammarInput267');input.value=' '+q.answer.toUpperCase()+' ';input.closest('form').requestSubmit();
     }else if(q.kind==='order'){
      // Verify selection, removal, clearing, and complete reconstruction.
      document.querySelector('#grammarWordBank267 button:not(:disabled)').click();
      document.querySelector('#grammarOrdered267 button').click();
      document.querySelector('#grammarWordBank267 button:not(:disabled)').click();
      document.getElementById('grammarClear267').click();
      if(document.querySelectorAll('#grammarOrdered267 button').length)throw Error('Clear did not work');
      let indices=q.tokens.map((_,k)=>k);
      if(wrongLast)indices.reverse();
      for(const k of indices)document.querySelector('#grammarWordBank267 button[data-word-index="'+k+'"]').click();
      const b=document.getElementById('grammarCheckOrder267');if(b.disabled)throw Error('Order check not enabled');b.click();b.click();
     }else{
      const value=wrongFirst&&n===0?q.options.find(x=>x!==q.answer):q.answer;
      const b=Array.from(document.querySelectorAll('#grammarAnswers267 button')).find(x=>x.textContent===value);b.click();b.click();
     }
    },{n,wrongFirst,wrongLast});
    assert.equal(await p.locator('#grammarNext267').isVisible(),true);
    assert.equal(await p.locator('#grammarFeedback267').isVisible(),true);
    assert.equal(await p.locator('#grammarWhy267').innerText(),await p.evaluate(()=>grammarSession267.entry.rule[s.lang]));
    assert.equal(await p.evaluate(()=>grammarSession267.answers.length),n+1);
    await p.evaluate(()=>document.getElementById('grammarNext267').click());
   }
  }
  // Core lesson test: Back returns to theory, and completion records the original lesson ID.
  await p.evaluate(()=>lesson(0,1));await p.locator('#grammarStart267').click();
  assert.equal(await p.locator('#back259').count(),1);await p.locator('#back259').click();
  assert.equal(await p.locator('#grammarStart267').count(),1);await p.locator('#grammarStart267').click();
  await answerRound(true);
  assert.match(await p.locator('#grammarScore267').innerText(),/^5 \/ 6/);
  assert.equal(await p.locator('#grammarReview267 section').count(),6);
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.done,s.hearts]),[100,['0-0','12-3'],2]);
  await p.locator('#grammarFinish267').click();
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.done,s.hearts]),[110,['0-0','12-3','0-1'],2]);
  console.log('PASS core grammar completion preserves original XP/lesson key, wrong answer continues and Back returns to theory');
  await p.evaluate(()=>games());await p.locator('#grammarGame267').click();
  assert.equal(await p.locator('#grammarLevel267 option').count(),5);
  const topics=[1,12,32,52,72],counts=[12,20,20,20,20];let xp=110;
  for(let k=0;k<5;k++){
   await p.locator('#grammarLevel267').selectOption(String(k));
   assert.equal(await p.locator('.grammarTopic267').count(),counts[k]);
   await p.evaluate(lang=>{s.lang=lang},k%3);
   await p.locator('.grammarTopic267[data-topic="'+topics[k]+'"]').click();
   assert.equal(await p.locator('#back259').count(),1);
   await answerRound(true);
   xp+=5;assert.match(await p.locator('#grammarScore267').innerText(),/^5 \/ 6/);assert.match(await p.locator('#grammarReward267').innerText(),/\+5 XP/);
   assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done]),[xp,2,['0-0','12-3','0-1']]);
   await p.locator('#grammarFinish267').click();
   assert.equal(await p.locator('#grammarLevel267').inputValue(),String(k));assert.match(await p.locator('.grammarTopic267[data-topic="'+topics[k]+'"]').innerText(),/5\/6/);
   console.log('PASS '+['A1','A2','B1','B2','C1'][k]+' choice, correction, typing, ordering, localized explanation, result and reward');
  }
  // Repeat with lower score and zero hearts: no repeat XP and no premature exit.
  await p.locator('#grammarLevel267').selectOption('0');await p.evaluate(()=>{s.hearts=0;s.lang=1});
  await p.locator('.grammarTopic267[data-topic="1"]').click();await answerRound(true,true);
  assert.match(await p.locator('#grammarScore267').innerText(),/^4 \/ 6/);
  assert.equal(await p.evaluate(()=>s.xp),xp);
  await p.locator('#grammarRetry267').click();assert.match(await p.locator('#grammarCount267').innerText(),/1 \/ 6/);
  await p.locator('#back259').click();assert.equal(await p.locator('#grammarLevel267').inputValue(),'0');await p.locator('#back259').click();
  assert.equal(await p.locator('#grammarGame267').count(),1);assert.equal(await p.locator('#listeningGame266').count(),1);
  await p.locator('#listeningGame266').click();assert.equal(await p.locator('#listenLevel266 option').count(),5);
  await p.locator('#back259').click();
  await p.evaluate(()=>{home();lesson(0,3)});assert.equal(await p.locator('.dialog-turn260').count(),12);
  assert.deepEqual(errors,[]);console.log('PASS repeat XP protection, zero hearts, retry, Back, old listening and conversations.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
