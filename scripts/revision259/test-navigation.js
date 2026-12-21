const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({headless:true,executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:393,height:785}});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.goto('file://'+path.resolve(process.argv[2]),{waitUntil:'load'});
 await p.waitForFunction(()=>typeof lesson==='function'&&typeof readingBank253==='object');
 const check=async(label,fn)=>{
  await p.evaluate(fn);
  const data=await p.evaluate(()=>{
    const back=document.getElementById('back259'),bar=document.getElementById('navigation259'),article=app.querySelector('article');
    return {one:app.querySelectorAll('#back259').length,above:!!(bar&&article&&(bar.compareDocumentPosition(article)&Node.DOCUMENT_POSITION_FOLLOWING)),separate:!!(back&&article&&!article.contains(back)),visible:!!back&&back.getBoundingClientRect().height>=44,
       old:[...app.querySelectorAll('.legacyBack259')].every(x=>getComputedStyle(x).display==='none')};
  });
  assert.deepEqual(data,{one:1,above:true,separate:true,visible:true,old:true},label);
  console.log('PASS',label);
 };
 const back=async()=>{await p.locator('#back259').click();};
 const noBack=async()=>assert.equal(await p.locator('#back259').count(),0);
 await p.evaluate(()=>{s.hearts=5;s.lang=1;home()});await noBack();
 await p.evaluate(()=>window.scrollTo(0,700));
 const scroll=await p.evaluate(()=>scrollY);
 for(let j=0;j<5;j++){
  await check('lesson '+j,'lesson(0,'+j+')');await back();await noBack();assert.equal(await p.evaluate(()=>scrollY),scroll);
 }

 await check('topic word game',()=>topicGame180(0));
 assert.equal(await p.locator('article > button.legacyBack259').count(),1);
 await back();await noBack();
 await p.evaluate(()=>games());
 for(const m of ['translate','reverse','spell','listen','sentence','match']){
  await check('game '+m,'start('+JSON.stringify(m)+')');await back();await noBack();
 }
 for(let m=0;m<4;m++){
  await check('practice '+m,'begin13('+m+')');await back();await noBack();
 }
 await p.evaluate(()=>profile());
 await check('exams menu',()=>menu14());
 await check('level exam',()=>begin14(0));await back();assert.equal(await p.locator('#back259').count(),1);
 await check('exam history',()=>history14());await back();
 await back();await noBack();
 await check('saved words',()=>dictionary());await back();await noBack();
 await check('mistake review',()=>review());await back();await noBack();
 await check('settings',()=>settings229());
 await check('speech settings',()=>speechSettings228());await back();
 await check('voice comparison',()=>voiceCompare233());await back();
 await check('backup',()=>backup171());await back();
 await back();await noBack();
 await p.evaluate(()=>games());
 await check('speaking game',()=>begin13(3));
 await p.evaluate(()=>{ex13.pos=1;draw13()});
 await check('speaking settings from active game',()=>speechSettings228(true));await back();
 assert.equal(await p.evaluate(()=>ex13.pos),1);await back();await noBack();
 await p.evaluate(()=>home());
 await check('topic game next question',()=>topicGame180(0));
 await p.locator('#choices180 button').first().click();
 assert.equal(await p.locator('#back259').count(),1);
 await back();await noBack();
 // Check language/theme and preservation of progress when backing out.
 await p.evaluate(()=>{s.lang=2;s.xp=123;s.done=['0-1'];home()});
 await check('Russian navigation',()=>lesson(0,0));assert.match(await p.locator('#back259').innerText(),/Назад/);await back();
 assert.deepEqual(await p.evaluate(()=>[s.xp,s.done]),[123,['0-1']]);
 assert.deepEqual(errors,[],'JavaScript exceptions');
 console.log('All navigation checks passed');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exit(1)});
