const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{
 const root=path.resolve(process.argv[2]),preview=process.argv[3];
 const server=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(f).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1.5,reducedMotion:'no-preference'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  await p.evaluate(()=>{s.lang=1;s.xp=635;s.hearts=2;s.done=['0-0','0-1','0-2'];s.theme='light';applyTheme();s.sound=false;localStorage.setItem('motion190','on');home()});
  const labels=['A1','A2','B1','B2','C1'],sectionCounts=[12,20,20,20,20];
  const expected=['orchard274','gardenFountain274','cafe274','forestClearing274','alpineCabin274'];
  for(let k=0;k<5;k++){
   const r=await p.evaluate(k=>{
    level=k;home();window.scrollTo(0,0);
    const map=app.querySelector('.journey180'),lands=[...map.querySelectorAll('.land180')],scenes=[...map.querySelectorAll('.garden268')], first=scenes[0];
    const ids=[...map.querySelectorAll('.garden268 [id]')].map(x=>x.id);
    const refs=[...map.querySelectorAll('.garden268 use')];
    const visibleRefs=[...first.querySelectorAll(':scope > use')].map(x=>x.getAttribute('href'));
    const river=lands.every(x=>x.querySelectorAll('.riverDetail274').length>=7);
    const heights=lands.map(l=>l.getBoundingClientRect().height);
    return {num:lands.length,river,visibleRefs,broken:refs.filter(x=>!document.getElementById(x.getAttribute('href').slice(1))).length,unique:ids.length===new Set(ids).size,buttonCount:map.querySelectorAll('.stop180 button').length,road:map.querySelector('#stone181').innerHTML,heights,progress:[s.xp,s.hearts,s.done],noOverflow:document.documentElement.scrollWidth<=innerWidth};
   },k);
   assert.equal(r.num,sectionCounts[k]);assert(r.river);assert(r.visibleRefs.some(x=>x.endsWith('_'+expected[k])),labels[k]+' specific artwork missing');assert.equal(r.broken,0);assert(r.unique);assert.equal(r.buttonCount,sectionCounts[k]*6);assert(r.road.includes('#baa6d4'));assert(r.heights.every(x=>x===r.heights[0]));assert(r.noOverflow);assert.deepEqual(r.progress,[635,2,['0-0','0-1','0-2']]);
   if(preview){fs.mkdirSync(preview,{recursive:true});await p.screenshot({path:path.join(preview,labels[k]+'-map.png'),animations:'disabled'});}
  }
  await p.evaluate(()=>{level=0;home();window.scrollTo(0,0)});
  await p.waitForFunction(()=>document.querySelector('.scenery180').classList.contains('gardenVisible268'));
  const duck=p.locator('.duckBob274').first(),fish=p.locator('.fishSwim274').first();
  assert.equal(await duck.evaluate(x=>getComputedStyle(x).animationName),'duckBob274');
  assert.equal(await fish.evaluate(x=>getComputedStyle(x).animationName),'fishSwim274');
  assert.equal(await p.locator('.duckBob274').last().evaluate(x=>getComputedStyle(x).animationPlayState),'paused');
  await p.locator('.tools177 button').filter({hasText:'Ҳаракат'}).click();
  assert.equal(await duck.evaluate(x=>getComputedStyle(x).animationName),'none');
  await p.locator('.tools177 button').filter({hasText:'Ҳаракат'}).click();
  assert.equal(await duck.evaluate(x=>getComputedStyle(x).animationName),'duckBob274');
  await p.emulateMedia({reducedMotion:'reduce'});assert.equal(await duck.evaluate(x=>getComputedStyle(x).animationName),'none');
  for(const w of [320,393,480]){
   await p.setViewportSize({width:w,height:850});
   for(const j of [0,1,2,3,4,5]){
    const b=p.locator('.land180').first().locator('.platform180').nth(j);await b.evaluate(x=>x.scrollIntoView({block:'center',behavior:'instant'}));
    assert(await b.evaluate(x=>{const r=x.getBoundingClientRect(),e=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return x===e||x.contains(e)}));
   }
  }
  await p.setViewportSize({width:393,height:850});await p.evaluate(()=>window.scrollTo(0,0));
  await p.locator('.land180').first().locator('.platform180').nth(0).click();assert.equal(await p.locator('#back259').count(),1);
  await p.locator('#back259').click();assert.equal(await p.locator('.garden268').count(),12);
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done]),[635,2,['0-0','0-1','0-2']]);assert.deepEqual(errors,[]);
  console.log('PASS: 92 themed map sections, valid artwork IDs and references, river animation and motion controls, responsive button hit targets, slide navigation and progress preserved.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
