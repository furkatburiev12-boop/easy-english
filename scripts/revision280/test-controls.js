const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{
 const root=path.resolve(process.argv[2]),preview=process.argv[3];
 const server=http.createServer((req,res)=>{const file=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',file.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(file).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1,reducedMotion:'reduce'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html');
  const shot=async name=>{if(preview){fs.mkdirSync(preview,{recursive:true});await p.evaluate(()=>window.scrollTo(0,0));await p.screenshot({path:path.join(preview,name+'.png'),animations:'disabled'})}};
  for(const [width,lang,theme,selected] of [[393,1,'light',0],[320,2,'dark',4],[480,0,'light',2],[320,1,'light',1],[393,2,'dark',3]]){
   const first=[0,12,32,52,72][selected];
   await p.setViewportSize({width,height:850});
   await p.evaluate(([lang,theme,selected,first])=>{
    s.lang=lang;s.theme=theme;s.xp=665;s.hearts=1;s.coins177=12;s.sound=false;
    s.done=[first+'-0',first+'-1'];applyTheme();chooseLevel(selected);
   },[lang,theme,selected,first]);
   await p.locator('.journey277').waitFor();
   const data=await p.evaluate(()=>{
    const first=document.querySelector('.land180'),stops=[...first.querySelectorAll('.stop180')];
    const box=x=>x.getBoundingClientRect();
    const header=document.querySelector('header'),brand=header.querySelector('.brand277'),stats=header.querySelector('.stats277');
    const top=document.querySelector('.top277'),tools=document.querySelector('.tools277'),nav=document.querySelector('#nav.nav277');
    const sign=first.querySelector('.topicSign277');
    const artFits=(parent,minimum)=>[...parent].every(el=>{
     const a=el.querySelector('.chromeArt280');if(!a||a.querySelectorAll('.chromePiece280').length!==4||a.getAttribute('aria-hidden')!=='true')return false;
     const r=box(a),pr=box(el),paint=getComputedStyle(a.querySelector('.cp0280'));
     return r.width>=minimum&&r.height>=minimum&&r.left>=pr.left-1&&r.right<=pr.right+1&&r.top>=pr.top-1&&r.bottom<=pr.bottom+1&&(paint.backgroundImage!=='none'||paint.backgroundColor!=='rgba(0, 0, 0, 0)'||paint.borderTopWidth!=='0px');
    });
    const allVisible=[...top.querySelectorAll('select,button'),...tools.querySelectorAll('button'),...nav.querySelectorAll('button')];
    return {
     title:brand.textContent.trim(),stats:stats.textContent.trim(),
     controlsArt:artFits(stats.querySelectorAll('.statChip277'),14)&&artFits(tools.querySelectorAll('button'),22)&&artFits(nav.querySelectorAll('button'),25),
     statsArt:stats.querySelectorAll('.chromeArt280').length,toolArt:tools.querySelectorAll('.chromeArt280').length,toolButtons:tools.querySelectorAll('button').length,navArt:nav.querySelectorAll('.chromeArt280').length,
     motion:tools.querySelector('[data-tool277=motion]').getAttribute('aria-pressed'),examIcon:!!top.querySelector('.exam280 .chromeArt280'),
     artwork:stops.every(stop=>{const b=stop.querySelector('button'),a=b.querySelector('.medalArt278');if(!a||a.querySelectorAll('.medalPiece278').length!==4||a.getAttribute('aria-hidden')!=='true')return false;const r=box(a),br=box(b);return r.width>35&&r.height>32&&r.left>=br.left&&r.right<=br.right&&r.top>=br.top&&r.bottom<=br.bottom&&(()=>{const paint=getComputedStyle(a.querySelector('.medalPiece0278'));return paint.backgroundImage!=='none'||paint.backgroundColor!=='rgba(0, 0, 0, 0)'})()}),
     totalArt:document.querySelectorAll('.medalArt278').length,allButtons:document.querySelectorAll('.stop180 button').length,test:tools.querySelector('[data-tool277=exam]')?.textContent.trim()||null,
     brandFits:box(brand).right<=box(stats).left+1&&box(brand.querySelector('.brandName277')).right<=box(stats).left+1&&box(stats).right<=innerWidth,
     nav:nav.querySelectorAll('.navIcon277').length,active:nav.querySelector('button.active')?.getAttribute('onclick'),current:nav.querySelector('button.active')?.getAttribute('aria-current'),
     signCount:sign.querySelector('.topicCount277').textContent,filled:sign.querySelectorAll('.filled277').length,
     signFits:box(sign).top>=box(first).top&&box(sign).bottom<=box(stops[0].querySelector('button')).top+2,
     allSigns:[...document.querySelectorAll('.land180')].every(land=>land.querySelectorAll('.stop180[data-skill277]').length===6&&land.querySelector('.topicSign277')),
     icons:stops.slice(0,5).every((stop,j)=>stop.querySelector('button svg path')?.getAttribute('d')===glyph81[j].match(/<path d="([^"]+)/)?.[1]),
     calls:stops.map(x=>x.querySelector('button').getAttribute('onclick')),done:stops.filter(x=>x.querySelector('button.done180')).length,next:stops.findIndex(x=>x.querySelector('button.next180')),
     check:getComputedStyle(stops[0].querySelector('button'),'::after').content,
     colours:stops.slice(2).map(x=>getComputedStyle(x.querySelector('button')).backgroundImage),
     fit:document.documentElement.scrollWidth<=innerWidth+1&&allVisible.every(x=>box(x).left>=0&&box(x).right<=innerWidth+1&&box(x).height>=38),
     progress:[document.querySelector('.levelTrack277').getAttribute('aria-valuenow'),document.querySelector('.levelTrack277').getAttribute('aria-valuemax')]
    };
   });
   assert(data.brandFits&&data.signFits&&data.fit&&data.allSigns&&data.controlsArt,JSON.stringify(data));
   assert.equal(data.statsArt,3);assert.equal(data.toolArt,data.toolButtons);assert.equal(data.navArt,4);assert.equal(data.motion,'true');assert(data.examIcon);
   assert.equal(data.title,'Easy English 28.0');assert(data.artwork,JSON.stringify(data));assert.equal(data.totalArt,data.allButtons);assert.equal(data.test,selected===0?null:['Test','Санҷиш','Тест'][lang]);assert.equal(data.stats,'❤️ 1 ⭐ 665 🪙 12');
   assert.equal(data.nav,4);assert.equal(data.active,'home()');assert.equal(data.current,'page');
   assert.equal(data.signCount,'2/5');assert.equal(data.filled,2);assert(data.icons);assert.equal(data.done,2);assert.equal(data.next,2);
   assert(data.check.includes('✓'));assert.equal(new Set(data.colours).size,4);
   assert.deepEqual(data.calls,[0,1,2,3,4,5].map(j=>j===5?'topicGame180('+first+')':'lesson('+first+','+j+')'));
   assert.deepEqual(data.progress,['2',selected===0?'60':'100']);
   await shot('main-'+selected+'-'+theme+'-'+width);
   const toggle=p.locator('[data-tool277=motion]');
   await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'false');
   assert(await p.evaluate(()=>localStorage.getItem('motion190')==='off'&&document.body.classList.contains('motionOff280')&&document.querySelector('.journey277').classList.contains('motionOff190')));
   await toggle.click();assert.equal(await toggle.getAttribute('aria-pressed'),'true');
   assert(await p.evaluate(()=>localStorage.getItem('motion190')==='on'&&!document.body.classList.contains('motionOff280')));
   if(selected!==0){await p.locator('[data-tool277=exam]').click();await p.locator('#back259').waitFor();await p.locator('#back259').click();await p.locator('.journey277').waitFor();}
   await p.locator('.land180').first().locator('.platform180').first().click();await p.locator('#back259').waitFor();
   assert.equal(await p.locator('.lessonHero275').count(),1);
   assert.equal(await p.locator('.lessonDecor275').getAttribute('data-skill275'),'vocabulary');
   await p.locator('#back259').click();await p.locator('.journey277').waitFor();
   for(const [call,selector] of [['games()','.tab-games276'],['vocab206()','.tab-vocab276'],['profile()','.tab-profile276']]){
    await p.locator('#nav button[onclick="'+call+'"]').click();await p.locator(selector).waitFor();
    assert.equal(await p.locator('#nav button.active').getAttribute('onclick'),call);
    assert.equal(await p.locator('#nav .navIcon277').count(),4);assert.equal(await p.locator('#nav .chromeArt280').count(),4);
   }
   await p.locator('#nav button[onclick="home()"]').click();await p.locator('.journey277').waitFor();
   assert.deepEqual(await p.evaluate(()=>[s.hearts,s.xp,s.coins177,s.done.slice()]),[1,665,12,[first+'-0',first+'-1']]);
  }
  await p.evaluate(()=>{s.hearts=5;s.xp=12345;s.coins177=1234;save()});
  assert.equal(await p.locator('#stats').textContent(),'❤️ 5 ⭐ 12345 🪙 1234');
  assert.equal(await p.locator('.statChip277').count(),3);assert.equal(await p.locator('#stats .chromeArt280').count(),3);
  const reduce=await p.locator('.platform180').first().evaluate(x=>getComputedStyle(x).transitionDuration);
  assert.equal(reduce,'0s');
  await p.emulateMedia({reducedMotion:'no-preference'});
  const enabled=await p.locator('.platform180').first().evaluate(x=>getComputedStyle(x).transitionDuration);
  assert(enabled.includes('0.15s'));
  await p.locator('[data-tool277=motion]').click();
  assert(!((await p.locator('.platform180').first().evaluate(x=>getComputedStyle(x).transitionDuration)).includes('0.15s')));
  await p.locator('[data-tool277=motion]').click();
  await p.emulateMedia({reducedMotion:'reduce'});
  await p.setViewportSize({width:320,height:700});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log('PASS: illustrated counters, shortcuts and four dock tabs; motion toggle and reduced motion; all six lesson miniatures, localized controls and original click handlers, A1–C1, three languages and three sizes; XP, coins, hearts and progress unchanged.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
