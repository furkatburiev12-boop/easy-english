const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{
 const root=path.resolve(process.argv[2]);
 const server=http.createServer((req,res)=>{
  const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:785}});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(()=>{
   const NativeAudio=window.Audio;window.players=[];
   // Keep real audio for a full playback test. A deterministic mock exposes an
   // adjustable media clock for checking all 340 boundaries without waiting minutes.
   window.useMock=false;
   window.Audio=function(url){
    if(!String(url).startsWith('blob:'))return new NativeAudio(url);
    if(!window.useMock){const a=new NativeAudio(url);players.push(a);return a}
    const a={paused:true,ended:false,currentTime:0,playbackRate:1,play(){this.paused=false;this.onplaying?.();return Promise.resolve()},pause(){this.paused=true;this.onpause?.()},removeAttribute(){},load(){}};
    players.push(a);return a;
   };window.Audio.prototype=NativeAudio.prototype;
  });
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  await p.evaluate(()=>{s.hearts=5;s.lang=1;home();lesson(59,3)});
  const prepare=()=>p.waitForFunction(()=>document.getElementById('dialogListen260')&&!document.getElementById('dialogListen260').disabled&&document.getElementById('dialogStatus260').textContent==='');
  await prepare();
  await p.locator('#dialogListen260').click();
  const expectTurn=async(i)=>{await p.waitForFunction(i=>{const turns=[...document.querySelectorAll('.dialog-turn260')];return turns[i]?.classList.contains('speaking261')&&turns.filter(x=>x.classList.contains('speaking261')).length===1},i);assert.equal(await p.locator('.speaking261[aria-current="true"]').count(),1)};
  await expectTurn(0);
  await expectTurn(1); // actual recorded voice changes without simulated time
  await p.locator('#dialogStop260').click();assert.equal(await p.locator('.speaking261').count(),0);assert.equal(await p.evaluate(()=>players[0].paused),true);
  await p.locator('#back259').click();
  await p.evaluate(()=>{window.useMock=true;s.slow203=true;home()});
  let boundaries=0;
  for(let topic=52;topic<72;topic++){
   await p.evaluate(i=>lesson(i,3),topic);await prepare();
   const urls=await p.evaluate(i=>dialogBank260[i].lines.map(l=>packAudio236[l.speaker===0?'male':'female'][l.key]),topic);
   const ends=[];let frames=0;
   for(const url of urls){const n=fs.statSync(path.join(root,url)).size;assert.equal(n%144,0);frames+=n/144;ends.push(frames*576/24000)}
   await p.locator('#dialogListen260').click();await expectTurn(0);
   assert.equal(await p.evaluate(()=>players.at(-1).playbackRate),0.88);
   for(let i=1;i<ends.length;i++){
    // Just before each exact boundary the previous line remains active.
    await p.evaluate(t=>{const a=players.at(-1);a.currentTime=t;a.ontimeupdate?.()},ends[i-1]-0.012);
    await expectTurn(i-1);
    // Exactly at the next segment, switch the highlight.
    await p.evaluate(t=>{const a=players.at(-1);a.currentTime=t;a.ontimeupdate?.()},ends[i-1]);
    await expectTurn(i);boundaries++;
   }
   // Auto-follow should bring the current line below sticky playback controls.
   if(topic===52){
    await p.waitForFunction(()=>{const r=document.querySelector('.speaking261').getBoundingClientRect(),c=document.querySelector('.dialog-controls260').getBoundingClientRect(),n=document.getElementById('nav').getBoundingClientRect();return r.top>=c.bottom-2&&r.bottom<=n.top+2});
    await p.locator('#dialogTranslate260').click();assert.equal(await p.locator('.speaking261 .dialog-translation260:visible').count(),1);
   }
   const theme=await p.evaluate(()=>{const turn=document.querySelector('.speaking261');const original=document.body.classList.contains('light');document.body.classList.add('light');const light=getComputedStyle(turn).backgroundColor;document.body.classList.remove('light');const dark=getComputedStyle(turn).backgroundColor;document.body.classList.toggle('light',original);return {light,dark}});
   assert.equal(theme.light,'rgb(255, 240, 187)');assert.equal(theme.dark,'rgb(75, 57, 32)');
   await p.evaluate(()=>{const a=players.at(-1);a.ended=true;a.onended?.()});
   assert.equal(await p.locator('.speaking261').count(),0);
   await p.locator('#dialogListen260').click();await expectTurn(0);
   await p.locator('#back259').click();assert.equal(await p.locator('.speaking261').count(),0);
   assert.equal(await p.evaluate(()=>players.at(-1).paused),true);
   console.log('PASS topic '+topic+' exact media-clock transitions and replay/Back');
  }
  assert.equal(boundaries,340);assert.deepEqual(errors,[]);
  // Earlier A1/A2/B1 dialogues still render and retain their translated turns.
  for(const i of [0,11,12,31,32,51]){await p.evaluate(i=>lesson(i,3),i);assert.equal(await p.locator('.dialog-turn260').count(),i<12?12:i<32?14:16);assert.equal(await p.locator('#back259').count(),1);await p.locator('#back259').click()}
  await p.evaluate(()=>{s.lang=2;home();lesson(52,3)});await p.locator('#dialogTranslate260').click();assert.match(await p.locator('.dialog-translation260').first().innerText(),/Спасибо за коммерческое предложение/);
  await p.locator('#back259').click();await p.evaluate(()=>{s.lang=1;s.xp=100;s.done=[];home();lesson(52,3)});
  await p.locator('#dialogComplete260').click();assert.deepEqual(await p.evaluate(()=>[s.done.includes('52-3'),s.xp]),[true,110]);
  console.log('PASS all 340 B2 transitions, actual audio playback, automatic follow, both themes, slow speed, translations, and cleanup');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
