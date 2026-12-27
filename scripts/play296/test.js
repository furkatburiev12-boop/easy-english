const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('fs'),http=require('http');
(async()=>{
 const html=fs.readFileSync(process.argv[2]);
 const server=http.createServer((req,res)=>{res.setHeader('Content-Type','text/html;charset=utf-8');res.end(html)});
 await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
  const p=await browser.newPage({viewport:{width:393,height:850},reducedMotion:'reduce'});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/feed',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({schema:1,ads:[{placement:'map',title:'Sponsor',description:'Sample',link:'https://example.com/',starts:'2020-01-01',ends:'2099-12-31'}]})}));
  await p.goto('http://127.0.0.1:'+server.address().port+'/');
  await p.locator('#flight285').waitFor({state:'detached',timeout:15000});
  await p.locator('[data-ad-placement="map"]').waitFor({state:'visible',timeout:15000});
  assert.equal(await p.locator('[data-ad-placement="map"] button').count(),0);
  await p.evaluate(()=>{window.calls=[];window.AndroidVoice={openPlay296(){calls.push('play')},downloadAudio296(lang){calls.push(lang)},openPrivacy297(){calls.push('privacy')},openAppPrivacy297(){calls.push('android-settings')},recognizeOffline220(){},finishOffline221(){},setupOffline220(){}};s.xp=635;s.done=['0-0'];s.hearts=3;s.sound=false;save();profile()});
  for(const [lang,code] of [[0,'en'],[1,'tg'],[2,'ru']]){
   await p.evaluate(lang=>{s.lang=lang;settings229()},lang);
   await p.locator('#settingsUpdate229').click();
   await p.locator('#settingsAudio296').click();
   assert.equal(await p.locator('#settingsRestore229,#reports282').count(),0);
   assert.equal(await p.evaluate(()=>calls.at(-1)),code);
   await p.locator('#settingsPrivacy297').click();
   assert.equal(await p.locator('#privacyBody297 section').count(),5);
   await p.locator('#privacyPolicy297').click();
   assert.equal(await p.evaluate(()=>calls.at(-1)),'privacy');
   await p.locator('#privacyPermissions297').click();
   assert.equal(await p.evaluate(()=>calls.at(-1)),'android-settings');
   await p.locator('#privacyBack297').click();
   await p.locator('#settingsSpeaking229').click();
   assert.equal(await p.evaluate(()=>speechCapabilities228().online),false);
   assert.equal(await p.locator('#speechModes228 button').count(),2);
   await p.locator('#speechSettingsBack228').click();
  }
  assert.deepEqual(await p.evaluate(()=>calls.filter(x=>x==='play')),['play','play','play']);
  assert.deepEqual(await p.evaluate(()=>[s.xp,s.hearts,s.done]),[635,3,['0-0']]);
  assert.deepEqual(errors,[]);
  console.log('PASS: Play-only update action and opt-in audio in all three languages; saved progress and informational sponsorship preserved.');
 }finally{await browser?.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
