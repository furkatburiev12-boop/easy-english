const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{
 const root=path.resolve(process.argv[2]);
 const server=http.createServer((req,res)=>{
  const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.mp3')?'audio/mpeg':file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');
  fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:785}});
  const exceptions=[];p.on('pageerror',e=>exceptions.push(e.message));
  await p.addInitScript(()=>{
   const NativeAudio=window.Audio;window.dialogPlayers=[];
   window.Audio=function(url){const a=new NativeAudio(url);if(String(url).startsWith('blob:'))dialogPlayers.push(a);return a};window.Audio.prototype=NativeAudio.prototype;
  });
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  await p.evaluate(()=>{s.lang=1;s.hearts=5;home();window.scrollTo(0,650)});
  const scroll=await p.evaluate(()=>scrollY);
  for(let i=0;i<12;i++){
   await p.evaluate(i=>lesson(i,3),i);
   assert.equal(await p.locator('#back259').count(),1);
   assert.equal(await p.locator('#dialog260 .dialog-turn260').count(),12);
   assert.equal(await p.locator('[data-speaker="0"]').count(),6);
   assert.equal(await p.locator('[data-speaker="1"]').count(),6);
   assert.equal(await p.locator('.dialog-translation260:visible').count(),0);
   await p.locator('#dialogTranslate260').click();
   assert.equal(await p.locator('.dialog-translation260:visible').count(),12);
   await p.locator('#dialogTranslate260').click();
   assert.equal(await p.locator('.dialog-translation260:visible').count(),0);
   await p.waitForFunction(()=>!document.getElementById('dialogListen260').disabled&&document.getElementById('dialogStatus260').textContent==='');
   await p.locator('#back259').click();
   assert.equal(await p.locator('#dialog260').count(),0);
   assert.equal(await p.evaluate(()=>scrollY),scroll);
   console.log('PASS A1 conversation '+i);
  }
  await p.evaluate(()=>lesson(0,3));await p.waitForFunction(()=>!document.getElementById('dialogListen260').disabled);
  await p.locator('#dialogListen260').click();
  await p.waitForFunction(()=>dialogPlayers.length===1&&!dialogPlayers[0].paused);
  await p.locator('#dialogStop260').click();
  assert.equal(await p.evaluate(()=>dialogPlayers[0].paused),true);
  await p.locator('#dialogListen260').click();await p.waitForFunction(()=>dialogPlayers.length===2&&!dialogPlayers[1].paused);
  await p.locator('#back259').click();
  assert.equal(await p.evaluate(()=>dialogPlayers[1].paused),true);
  await p.evaluate(()=>{s.lang=2;home();lesson(0,3)});await p.locator('#dialogTranslate260').click();
  assert.match(await p.locator('.dialog-translation260').first().innerText(),/Привет/);
  await p.locator('#back259').click();await p.evaluate(()=>{s.lang=1;home();lesson(12,3)});
  assert.equal(await p.locator('#dialog260').count(),0);assert.equal(await p.locator('#back259').count(),1);
  await p.locator('#back259').click();await p.evaluate(()=>{s.xp=100;s.done=[];lesson(0,3)});
  await p.locator('#dialogComplete260').click();
  assert.deepEqual(await p.evaluate(()=>[s.done.includes('0-3'),s.xp]),[true,110]);
  assert.deepEqual(exceptions,[]);
  console.log('PASS audio start/stop/replay/back, translations, legacy later levels, completion and XP.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
