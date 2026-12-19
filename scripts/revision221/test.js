const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'speech.js'),'utf8');
const buttons=[],children=[],calls=[],graded=[];
const c={append(x){children.push(x);}},e={locked:false};
const ctx={console,window:null,document:{createElement(){return {setAttribute(){},textContent:''}},getElementById(id){return id==='exControls'?c:{}},body:{}},
 AndroidVoice:{recognizeOffline220(id){calls.push(['start',id])},setupOffline220(id){calls.push(['setup',id])},finishOffline221(id){calls.push(['finish',id])},cancelOffline220(id){calls.push(['cancel',id])},recognizeSpeech(id){calls.push(['online',id])}},
 MutationObserver:class{observe(){} disconnect(){}},t:(en,tj,ru)=>en,norm13:x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),grade13:(...x)=>graded.push(x)};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);
ctx.speech219(c,e,'It is cold today.',(label,fn)=>{const b={label,disabled:false,hidden:false,click(){if(!this.disabled)fn()}};buttons.push(b);return b});
const button=label=>buttons.find(b=>b.label.includes(label));const info=children[0];
assert(button('Finish speaking').hidden);
button('Download English model').click();let id=calls.at(-1)[1];assert.equal(calls.at(-1)[0],'setup');
ctx.offlineSetup220(id,'downloading',40);assert.match(info.textContent,/40%/);
ctx.offlineSetup220(id,'installing',100);assert.match(info.textContent,/Installing/);
assert(button('Speak offline').disabled);
ctx.offlineSetup220(id,'ready',100);assert.match(info.textContent,/ready/);assert(!button('Speak offline').disabled);
button('Speak offline').click();id=calls.at(-1)[1];assert.equal(calls.at(-1)[0],'start');
ctx.offlineState220(id,'listening');assert(!button('Finish speaking').hidden);
button('Finish speaking').click();assert.equal(calls.at(-1)[0],'finish');
ctx.speechResult219(id,['it is cold today'],'');assert.equal(graded.length,1);assert(button('Finish speaking').hidden);
button('Speak offline').click();id=calls.at(-1)[1];ctx.offlineState220(id,'listening');ctx.speechResult219(id,['it is cold'],'');assert.equal(graded.length,1);assert.match(info.textContent,/Try again/);
button('Speak offline').click();id=calls.at(-1)[1];button('Cancel listening').click();assert.equal(calls.at(-1)[0],'cancel');ctx.speechResult219(id,[],'cancelled');assert(!button('Speak offline').disabled);
button('Speak online').click();id=calls.at(-1)[1];assert.equal(calls.at(-1)[0],'online');ctx.speechResult219(id,['it is cold today'],'');assert.equal(graded.length,2);
console.log('Vosk speaking UI tests passed: model setup, install, listening, finish, scoring, cancellation, online option');
