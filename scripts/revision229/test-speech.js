const fs=require('node:fs'), assert=require('node:assert/strict'), vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'speech.js'),'utf8');
function scenario(mode){
 const targets=['It is cold today.','I am Ali.','A bird can fly.','This is a book.','I like apples.','Where is the shop?'];
 const calls=[],graded=[],observers=[],rounds=[],e={m:3,locked:false,pos:0,score:0,items:targets.map(sentence=>({sentence}))};
 const element=()=>({children:[],dataset:{},hidden:false,textContent:'',style:{},disabled:false,setAttribute(){},addEventListener(){},append(...items){this.children.push(...items)},click(){if(!this.disabled&&this.onclick)this.onclick()}});
 let current,buttons,feedback,advances=0,scrolled=0,highlighted=false,completion='',settings={},saves=0,profileVisited=false;
 const next={hidden:true,disabled:false,classList:{add(x){highlighted=x==='speechNext226'}},scrollIntoView(){scrolled++},click(){if(!this.hidden&&e.locked){advances++;e.pos++;this.hidden=true;draw()}}};
 const ctx={console,window:null,s:{speechMode228:mode},save(){saves++},profile(){throw Error('Speaking settings should return to central Settings')},settings229(){profileVisited=true;settings={}},draw13:()=>draw(),document:{createElement(){return element()},getElementById(id){return id==='exControls'?current:id==='exNext'?next:id==='exFeedback'?feedback:id==='app'?{}:settings[id]||null},body:{}},
 AndroidVoice:{manualCapture223(){return true},accuracy224(){return true},recognizeOffline220(id){calls.push(['start',id])},setupOffline220(id){calls.push(['setup',id])},finishOffline221(id){calls.push(['finish',id])},cancelOffline220(id){calls.push(['cancel',id])},recognizeSpeech(id){calls.push(['online',id])}},
 MutationObserver:class{constructor(fn){this.fn=fn;this.connected=true;observers.push(this)}observe(){}disconnect(){this.connected=false}},t:(en,tj,ru)=>en,norm13:x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),show:html=>{completion=html;current=null;settings={};for(const m of html.matchAll(/id="(speech[^"]+)"/g))settings[m[1]]=element()},grade13:(a,b)=>{if(e.locked)return;e.locked=true;e.score++;graded.push([a,b]);feedback.textContent='✓ +5 XP';buttons.forEach(b=>b.disabled=true);next.hidden=false}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);
 function draw(){
  settings={};
  if(e.pos>=e.items.length){current=null;return}
  e.locked=false;buttons=[];const children=[];feedback={textContent:''};
  current={append(...items){children.push(...items)},querySelectorAll(){return buttons}};
  ctx.speech219(current,e,targets[e.pos],(label,fn)=>{const b={label,textContent:label,style:{},disabled:false,hidden:false,click(){if(!this.disabled&&!this.hidden)fn()}};buttons.push(b);return b});
  const panel=children.find(x=>x.className==='recording222'),card=panel?.children[0],info=children[0], ownButtons=buttons;
  rounds.push({button:label=>ownButtons.find(b=>b.label.includes(label)),buttons:ownButtons,panel,card,info});
 }
 draw();
 return {ctx,calls,graded,e,next,rounds,targets,get settings(){return settings},get saves(){return saves},get profileVisited(){return profileVisited},get now(){return rounds.at(-1)},get feedback(){return feedback},get completion(){return completion},get advances(){return advances},get scrolled(){return scrolled},get highlighted(){return highlighted},flush(){for(const o of observers)if(o.connected)o.fn()}};
}
{
 const x=scenario();
 x.now.button('🎙️ Speak').click();
 for(let i=0;i<6;i++){
  const round=x.now,id=x.calls.at(-1)[1];assert.equal(x.calls.at(-1)[0],'start');assert.equal(round.panel.dataset.state,'checking');assert(!round.panel.hidden);
  assert.equal(round.card.children[2].textContent,x.targets[i]);assert.equal(round.card.children[0].children[0].textContent,(i+1)+' / 6');
  x.ctx.offlineState220(id,'listening');assert.equal(round.panel.dataset.state,'listening');round.button('Finish speaking').click();assert.equal(x.calls.at(-1)[0],'finish');
  x.ctx.speechResult219(id,['not the target',x.targets[i]],'');assert.equal(x.graded.length,i+1);assert.equal(x.e.score,i+1);assert(x.e.locked);assert.equal(round.panel.dataset.state,'correct');
  assert.equal(round.card.children[0].children[1].textContent,'★ '+((i+1)*5)+' XP');
  x.flush();assert(!round.panel.hidden);const next=round.button('Next (+5 XP)');assert.equal(next.textContent,i===5?'Finish game':'Next');assert(!next.disabled);
  // Duplicate callbacks and taps cannot add XP or skip questions.
  x.ctx.speechResult219(id,[x.targets[i]],'');assert.equal(x.graded.length,i+1);next.click();next.click();x.flush();
  assert.equal(x.advances,i+1);assert.equal(x.graded.length,i+1);assert(round.panel.hidden);
  if(i<5){assert.equal(x.e.pos,i+1);assert.equal(x.now.panel.dataset.state,'checking');assert.notEqual(x.calls.at(-1)[1],id)}
 }
 assert.match(x.completion,/Game completed!/);assert.match(x.completion,/6 \/ 6/);assert.match(x.completion,/\+30 XP/);assert.equal(x.calls.filter(c=>c[0]==='start').length,6);assert.equal(x.calls.filter(c=>c[0]==='setup').length,0);
}
{
 const x=scenario();x.now.button('🎙️ Speak').click();let id=x.calls.at(-1)[1];x.ctx.speechResult219(id,['it is cool today'],'');assert.equal(x.now.panel.dataset.state,'retry');assert.match(x.now.info.textContent,/Check this word: cold/);assert.equal(x.now.button('Next (+5 XP)').textContent,'Try again');assert.equal(x.graded.length,0);
 x.now.button('Next (+5 XP)').click();id=x.calls.at(-1)[1];assert.equal(x.calls.at(-1)[0],'start');assert.equal(x.advances,0);x.now.button('Cancel listening').click();x.ctx.speechResult219(id,[],'cancelled');assert(x.now.panel.hidden);
}
{
 const x=scenario('online');x.now.button('🎙️ Speak').click();let id=x.calls.at(-1)[1];assert.equal(x.calls.at(-1)[0],'online');x.ctx.speechResult219(id,['it is cold today'],'');assert(x.e.locked);assert(!x.next.hidden);x.flush();assert(x.now.buttons.every(b=>b.hidden&&b.style.display==='none'));assert(x.highlighted);assert.equal(x.scrolled,1);x.next.click();assert.equal(x.advances,1);assert(x.now.panel.hidden);
}
{
 const x=scenario();x.e.locked=true;x.next.hidden=false;x.flush();assert(x.now.info.hidden);assert(x.now.buttons.every(b=>b.hidden));assert(x.highlighted);assert.equal(x.scrolled,1);
}
{
 const x=scenario();
 assert.equal(x.now.buttons.filter(b=>!b.hidden).length,1);
 assert.equal(x.now.buttons.filter(b=>!b.hidden)[0].label,'🎙️ Speak');
 assert.equal(x.now.info.textContent,'');
 assert(!x.now.button('Download English model'));assert(!x.now.button('Speak online'));assert(!x.now.button('Practised aloud'));
 x.ctx.speechSettings228(false);
 assert.match(x.completion,/Speaking settings/);
 assert.equal(x.calls.length,0,'settings must not download without user request');
 const options=x.settings.speechModes228.children;
 assert.equal(options[0].textContent,'✓ Offline (recommended)');
 options[2].click();assert.equal(x.ctx.s.speechMode228,'online');assert.equal(x.saves,1);
 x.settings.speechModes228.children[0].click();assert.equal(x.ctx.s.speechMode228,'offline');assert.equal(x.saves,2);
 const modelButton=x.settings.speechModelButton228;modelButton.click();assert(modelButton.disabled);
 const id=x.calls.at(-1)[1];assert.equal(x.calls.at(-1)[0],'setup');
 x.ctx.offlineSetup220(id,'downloading',42);assert.match(x.settings.speechModelStatus228.textContent,/42%/);
 x.ctx.speechSettings228(false);assert(x.settings.speechModelButton228.disabled);assert.match(x.settings.speechModelStatus228.textContent,/42%/);
 x.ctx.offlineSetup220(id,'installing',100);assert.match(x.settings.speechModelStatus228.textContent,/Installing/);
 x.ctx.offlineSetup220(id,'ready',100);assert(!x.settings.speechModelButton228.disabled);
 assert.match(x.settings.speechModelStatus228.textContent,/No new download needed/);assert(x.ctx.s.speechModelReady228);
 x.settings.speechSettingsBack228.click();assert(x.profileVisited);
}
{
 const x=scenario();x.now.button('🎙️ Speak').click();let id=x.calls.at(-1)[1];
 x.ctx.speechResult219(id,[],'offline-model');assert.equal(x.now.panel.dataset.state,'retry');
 assert.equal(x.now.button('Next (+5 XP)').textContent,'Speaking settings');
 x.now.button('Next (+5 XP)').click();assert.match(x.completion,/Back to game/);
 x.settings.speechSettingsBack228.click();assert.equal(x.e.pos,0);assert(x.now.panel.hidden);assert.equal(x.calls.filter(c=>c[0]==='setup').length,0);
}
{
 const x=scenario('manual');assert(!x.now.panel);assert.equal(x.now.buttons.length,1);x.now.button('Practised aloud').click();
 assert(x.e.locked);assert.equal(x.graded.length,0);assert(!x.next.hidden);assert.equal(x.calls.length,0);assert.match(x.feedback.textContent,/no XP/);
 x.next.click();assert.equal(x.advances,1);
}
console.log('Speaking settings tests passed: no game setup controls, persistent mode, explicit model preparation and progress, missing-model recovery, manual mode, and all six continuous offline rounds');
