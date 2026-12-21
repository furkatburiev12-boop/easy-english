const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{
 const root=path.resolve(process.argv[2]),preview=process.argv[3],server=http.createServer((req,res)=>{
  const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));
  if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(file).pipe(res);
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1.5}),errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  const expected=[12,20,20,20,20],themes=["countryside","gardens","village","forest","mountains"],landmarks=["tree","blossomTree","clocktower","firGroup","mountain"];
  await p.evaluate(()=>{s.lang=1;s.hearts=2;s.xp=590;s.done=['0-0','12-3'];s.sound=false;localStorage.setItem('motion190','on');home()});
  for(let k=0;k<5;k++){
   const result=await p.evaluate(k=>{
    level=k;home();
    const map=app.querySelector('.journey180'),lands=Array.from(map.querySelectorAll('.land180'));
    const ids=Array.from(map.querySelectorAll('.garden268 [id]')).map(x=>x.id);
    const refs=Array.from(map.querySelectorAll('.garden268 use'));
    return {lands:lands.length,scenes:map.querySelectorAll('.garden268').length,theme:map.dataset.landscape269,matched:lands.every(l=>l.querySelector(".garden268").dataset.landscape269===map.dataset.landscape269),artIds:ids,
      stops:map.querySelectorAll('.stop180 button').length,waterfalls:map.querySelectorAll('.cascade268').length,
      broken:refs.filter(x=>!document.getElementById(x.getAttribute('href').slice(1))).length,
      duplicateIds:ids.length-new Set(ids).size,
      decorative:lands.every(x=>x.querySelector('.scenery180').getAttribute('aria-hidden')==='true'&&getComputedStyle(x.querySelector('.scenery180')).pointerEvents==='none'),
      buttons:lands.every(x=>x.querySelectorAll('.stop180 button').length===6),
      state:[s.xp,s.hearts,s.done.slice()]};
   },k);
   assert.equal(result.lands,expected[k]);assert.equal(result.scenes,expected[k]);
   assert.equal(result.stops,expected[k]*6);assert.equal(result.waterfalls,k===3?expected[k]*2:Math.ceil(expected[k]/2));assert.equal(result.theme,themes[k]);assert(result.matched);assert(result.artIds.some(id=>id.endsWith("_"+landmarks[k])));assert.equal(result.broken,0);assert.equal(result.duplicateIds,0);
   assert(result.decorative&&result.buttons);assert.deepEqual(result.state,[590,2,['0-0','12-3']]);
   if(preview){fs.mkdirSync(preview,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(preview,['A1','A2','B1','B2','C1'][k]+'.png'),animations:'disabled'});}
   console.log('PASS '+['A1','A2','B1','B2','C1'][k]+' '+themes[k]+' map and artwork, 6 real lesson buttons and unchanged progress');
  }
  await p.evaluate(()=>{level=3;home();window.scrollTo(0,0)});
  await p.waitForFunction(()=>document.querySelector('.scenery180').classList.contains('gardenVisible268'));
  assert.equal(await p.locator('.riverFlow268').first().evaluate(el=>getComputedStyle(el).animationName),'gardenFlow268');
  assert.equal(await p.locator('.riverFlow268').last().evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
  const motion=p.locator('.tools177 button').filter({hasText:'Ҳаракат'});
  await motion.click();assert.equal(await p.locator('.riverFlow268').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await p.evaluate(()=>localStorage.getItem('motion190')),'off');
  await motion.click();assert.equal(await p.locator('.riverFlow268').first().evaluate(el=>getComputedStyle(el).animationName),'gardenFlow268');
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await p.locator('.riverFlow268').first().evaluate(el=>getComputedStyle(el).animationName),'none');
  await p.emulateMedia({reducedMotion:'no-preference'});
  for(const width of [320,393,480]){
   await p.setViewportSize({width,height:850});await p.evaluate(()=>window.scrollTo(0,0));
   for(const i of [0,1,2]){
    const button=p.locator('.land180').first().locator('.platform180').nth(i);
    await button.evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}));
    const hit=await button.evaluate(b=>{
     const r=b.getBoundingClientRect(),target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return b===target||b.contains(target);
    });assert(hit,'lesson button intercepted at width '+width+', stop '+i);
   }
  }
  await p.setViewportSize({width:393,height:850});await p.evaluate(()=>window.scrollTo(0,0));
  
  const grammar=p.locator('.land180').first().locator('.platform180').nth(1);await grammar.click();
  assert.equal(await p.locator('#grammarStart267').count(),1);
  await p.locator('#back259').click();assert.equal(await p.locator('.garden268').count(),20);
  await p.locator('.land180').first().locator('.platform180').nth(0).click();
  assert.equal(await p.locator('#back259').count(),1);
  await p.locator('#back259').click();assert.equal(await p.locator('.garden268').count(),20);
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done.slice()]),[590,2,['0-0','12-3']]);
  assert.deepEqual(errors,[]);
  console.log('PASS motion on/off, reduced motion, offscreen pause, three screen widths, lesson navigation and saved progress');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});

