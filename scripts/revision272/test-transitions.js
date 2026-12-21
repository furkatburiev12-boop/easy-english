const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
(async()=>{
 const root=path.resolve(process.argv[2]),preview=process.argv[3];
 const server=http.createServer((req,res)=>{const f=path.join(root,decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404);res.end();return}res.setHeader('Content-Type',f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream');fs.createReadStream(f).pipe(res)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},deviceScaleFactor:1.5,reducedMotion:'no-preference'}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  await p.goto('http://127.0.0.1:'+server.address().port+'/lessons.html',{waitUntil:'load'});
  const settle=()=>p.waitForFunction(()=>!document.querySelector('.pageExit272')&&!document.querySelector('main').getAnimations().some(a=>a.playState==='running'||a.pending));
  const shot=async name=>{if(preview){fs.mkdirSync(preview,{recursive:true});await p.screenshot({path:path.join(preview,name+'.png')})}};
  async function enter(code){
   const result=await p.evaluate(code+'; (()=>{const a=document.querySelector("main").getAnimations()[0];return {frames:a?.effect.getKeyframes().map(f=>f.transform),back:!!document.getElementById("back259"),map:!!app.querySelector(".journey180")}})()');
   assert.match(result.frames[0],/100vw/);assert(!result.frames[1].includes('100vw'));assert(result.back);assert(!result.map);await settle();
  }
  async function back(){
   const result=await p.evaluate(()=>{document.getElementById('back259').click();const layer=document.querySelector('.pageExit272'),a=layer?.getAnimations()[0];return {frames:a?.effect.getKeyframes().map(f=>f.transform),shadow:layer?.dataset.snapshot272==='ready'&&layer.shadowRoot===null,duplicate:document.querySelectorAll('#navigation259').length,pointer:layer&&getComputedStyle(layer).pointerEvents}});
   assert(!result.frames[0].includes('100vw'));assert.match(result.frames[1],/100vw/);assert(result.shadow);assert(result.duplicate<=1);assert.equal(result.pointer,'none');await settle();
  }
  await p.evaluate(()=>{s.lang=1;s.xp=590;s.hearts=5;s.done=['0-0'];s.sound=false;s.theme='light';applyTheme();localStorage.setItem('motion190','on');level=0;home()});
  for(let j=0;j<5;j++){
   await p.evaluate(()=>window.scrollTo(0,650));let before=await p.evaluate(()=>window.scrollY);
   await enter('lesson(0,'+j+')');await back();
   assert.equal(await p.locator('.journey180').count(),1);assert.equal(await p.evaluate(()=>window.scrollY),before);
  }
  await p.evaluate(()=>games());await enter('grammarMenu267()');await enter('grammarRound267(0)');await back();await back();
  // Actual question-state changes do not replay page motion.
  await p.evaluate(()=>{home();lesson(0,2)});await settle();
  await p.evaluate(()=>{const correct=pool[pos][s.lang||1];Array.from(document.querySelectorAll('#choices button')).find(b=>b.textContent===correct).click()});
  await p.locator('#next').click();assert.equal(await p.evaluate(()=>document.querySelector('main').getAnimations().length),0);assert.equal(await p.evaluate(()=>pos),1);await back();
  await p.evaluate(()=>profile());await enter('settings229()');await back();await enter('rewards177()');await back();
  // Capture both directions at the midpoint, with header and navigation stationary.
  await p.evaluate(()=>{home();lesson(0,0);const a=document.querySelector('main').getAnimations()[0];a.pause();a.currentTime=100});
  await shot('enter-from-right');await p.evaluate(()=>document.querySelector('main').getAnimations()[0].finish());await settle();
  await p.evaluate(()=>{document.getElementById('back259').click();const a=document.querySelector('.pageExit272').getAnimations()[0];a.pause();a.currentTime=120});
  const bounds=await p.evaluate(()=>{const r=document.querySelector('.pageExit272').getBoundingClientRect();return[r.top,document.querySelector('header').getBoundingClientRect().bottom,r.bottom,document.getElementById('nav').getBoundingClientRect().top]});
  assert(Math.abs(bounds[0]-bounds[1])<2);assert(Math.abs(bounds[2]-bounds[3])<2);await shot('exit-to-right');
  await p.evaluate(()=>document.querySelector('.pageExit272').getAnimations()[0].finish());await settle();
  // Motion setting and OS preference both suppress animations.
  await p.evaluate(()=>{localStorage.setItem('motion190','off');lesson(0,0)});
  assert.equal(await p.evaluate(()=>document.querySelector('main').getAnimations().length),0);
  await p.evaluate(()=>document.getElementById('back259').click());assert.equal(await p.locator('.pageExit272').count(),0);
  await p.emulateMedia({reducedMotion:'reduce'});await p.evaluate(()=>{localStorage.setItem('motion190','on');lesson(0,1)});
  assert.equal(await p.evaluate(()=>document.querySelector('main').getAnimations().length),0);
  await p.evaluate(()=>document.getElementById('back259').click());assert.equal(await p.locator('.pageExit272').count(),0);
  await p.emulateMedia({reducedMotion:'no-preference'});
  // Interrupt an in-flight transition by switching tabs, then enter another task.
  await p.evaluate(()=>{lesson(0,0);games();grammarMenu267()});await settle();await back();
  await p.setViewportSize({width:320,height:740});await p.evaluate(()=>{s.theme='dark';applyTheme();home();lesson(0,3)});await settle();
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await back();
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done]),[595,5,['0-0']]);assert.deepEqual(errors,[]);
  console.log('PASS: five lesson types, nested games, settings and rewards; correct slide directions; fixed header/footer; immediate Next; retained scroll and progress; reduced-motion and transition interruption.');
 }finally{if(browser)await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exit(1)});
