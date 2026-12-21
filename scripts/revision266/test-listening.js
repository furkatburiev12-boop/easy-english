const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{
 const root=path.resolve(process.argv[2]);
 const server=http.createServer((req,res)=>{
  const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:785}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   const NativeAudio=window.Audio;window.listeningPlayers=[];
   window.Audio=function(url){const a=new NativeAudio(url);if(String(url).startsWith('blob:'))listeningPlayers.push(a);return a};
   window.Audio.prototype=NativeAudio.prototype;
  });
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  await p.evaluate(()=>{s.lang=1;s.hearts=2;s.xp=100;s.done=['0-0','12-3'];s.sound=false;s.slow203=true;s.listeningBest266={};home();games()});
  await p.locator('#listeningGame266').click();
  assert.equal(await p.locator('#back259').count(),1);
  assert.equal(await p.locator('#listenLevel266 option').count(),5);
  const first=[0,12,32,52,72],counts=[12,20,20,20,20],qcounts=[10,12,14,16,18];
  let expectedXP=100;
  const ready=()=>p.waitForFunction(()=>listeningSession266?.url&&!listeningSession266.loading);
  const play=async()=>{
   await ready();await p.locator('#listenPlay266').click();
   await p.waitForFunction(()=>listeningSession266?.heard&&listeningSession266?.player?.currentTime>0.08);
   assert.equal(await p.evaluate(()=>listeningSession266.player.playbackRate),.88);
  };
  for(let k=0;k<5;k++){
   await p.locator('#listenLevel266').selectOption(String(k));
   assert.equal(await p.locator('.listenTopic266').count(),counts[k]);
   await p.evaluate(g=>{s.voice203=g},k%2?'female':'male');
   await p.locator('.listenTopic266[data-topic="'+first[k]+'"]').click();
   assert.equal(await p.locator('#back259').count(),1);
   assert.equal(await p.locator('#listenTranscriptBody266').count(),0);
   assert.equal(await p.locator('#listenStart266').isDisabled(),true);
   await ready();assert(await p.evaluate(()=>listeningSession266.duration)>20);
   await play();
   if(k===0){
    await p.evaluate(()=>{const seek=document.getElementById('listenSeek266');seek.value=5;seek.dispatchEvent(new Event('input'))});
    await p.waitForFunction(()=>listeningSession266.player.currentTime>=4.9);
    await p.locator('#listenStop266').click();
    assert.equal(await p.evaluate(()=>listeningPlayers.at(-1).paused),true);
    await play();await p.evaluate(()=>window.dispatchEvent(new Event('blur')));
    assert.equal(await p.evaluate(()=>listeningPlayers.at(-1).paused),true);
    assert.equal(await p.locator('#listenStart266').isEnabled(),true);
   }
   // Start always stops the audio, and the transcript is never inserted during questions.
   await p.locator('#listenStart266').click();
   assert.equal(await p.evaluate(()=>listeningPlayers.at(-1).paused),true);
   assert.equal(await p.locator('#listenTranscriptBody266').count(),0);
   assert.equal(await p.evaluate(()=>listeningSession266.questions.length),qcounts[k]);
   // Wrong first answer, followed by all correct answers (including typed cloze).
   for(let n=0;n<qcounts[k];n++){
    await p.evaluate(({n})=>{
     const session=listeningSession266,q=session.questions[n];if(session.pos!==n)throw Error('Wrong question index');
     if(q.kind==='cloze'){
      const input=document.getElementById('listenInput266');input.value=' '+q.answer.toUpperCase()+' ';input.closest('form').requestSubmit();
     }else{
      const value=n===0?q.options.find(x=>x!==q.answer):q.answer;
      const button=Array.from(document.querySelectorAll('#listenAnswers266 button')).find(b=>b.textContent===value);button.click();button.click();
     }
    },{n});
    assert.equal(await p.locator('#listenNext266').isVisible(),true);
    assert.equal(await p.locator('#listenAnswers266 button:enabled').count(),0);
    assert.equal(await p.evaluate(()=>listeningSession266.answers.length),n+1);
    await p.evaluate(()=>document.getElementById('listenNext266').click());
   }
   const score=qcounts[k]-1;expectedXP+=score;
   assert.match(await p.locator('#listenScore266').innerText(),new RegExp('^'+score+' / '+qcounts[k]));
   assert.match(await p.locator('#listenReward266').innerText(),new RegExp('\\+'+score+' XP'));
   assert.equal(await p.locator('#listenReviewBody266 section').count(),qcounts[k]);
   assert.equal(await p.locator('#listenTranscript266').evaluate(e=>e.open),false);
   await p.locator('#listenTranscript266 summary').click();
   assert.equal(await p.locator('#listenTranscriptBody266').innerText(),await p.evaluate(()=>listeningSession266.entry.passage));
   assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done,s.listeningBest266[listeningSession266.i]]),[expectedXP,2,['0-0','12-3'],score]);
   await p.locator('#listenMenuReturn266').click();
   assert.equal(await p.locator('#listenLevel266').inputValue(),String(k));
   assert.match(await p.locator('.listenTopic266[data-topic="'+first[k]+'"]').innerText(),new RegExp(score+'/'+qcounts[k]));
   console.log('PASS '+['A1','A2','B1','B2','C1'][k]+': real local audio, score, wrong answer continues, cloze input, rewards and transcript review');
  }
  // Repeating A1 with a worse score cannot add XP; zero hearts do not block this learning mode.
  await p.locator('#listenLevel266').selectOption('0');
  await p.evaluate(()=>{s.lang=2;s.hearts=0;s.slow203=true;s.voice203='female'});
  await p.locator('.listenTopic266[data-topic="0"]').click();await play();
  await p.locator('#listenStart266').click();
  for(let n=0;n<10;n++){
   await p.evaluate(()=>{
    const q=listeningSession266.questions[listeningSession266.pos];
    if(q.kind==='cloze'){const e=document.querySelector('#listenInput266');e.value='not correct';e.closest('form').requestSubmit()}
    else [...document.querySelectorAll('#listenAnswers266 button')].find(b=>b.textContent!==q.answer).click();
    document.getElementById('listenNext266').click();
   });
  }
  assert.match(await p.locator('#listenScore266').innerText(),/^0 \/ 10/);
  assert.equal(await p.evaluate(()=>s.xp),expectedXP);
  await p.locator('#listenRetry266').click();await play();
  await p.locator('#back259').click();
  assert.equal(await p.evaluate(()=>listeningSession266),null);
  assert.equal(await p.evaluate(()=>listeningPlayers.at(-1).paused),true);
  assert.equal(await p.locator('#listenLevel266').inputValue(),'0');
  await p.locator('#back259').click();
  assert.equal(await p.locator('#listeningGame266').count(),1);
  assert.equal(await p.locator('#navigation259').count(),0);
  // Old activities and stored progress remain available.
  await p.evaluate(()=>{home();lesson(0,4)});
  assert.equal(await p.locator('#reading253').count(),1);
  await p.locator('#back259').click();await p.evaluate(()=>lesson(0,3));
  assert.equal(await p.locator('.dialog-turn260').count(),12);
  assert.deepEqual(await p.evaluate(()=>s.done),['0-0','12-3']);
  assert.deepEqual(errors,[]);
  console.log('PASS repeat reward protection, zero hearts, Russian labels, retry, separate Back, old reading and conversation.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
