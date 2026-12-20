const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'speech.js'),'utf8');
const buttons=[],children=[],calls=[],graded=[];
const element=()=>({children:[],dataset:{},hidden:false,textContent:'',setAttribute(){},addEventListener(){},append(...items){this.children.push(...items)}});
const c={append(...items){children.push(...items);}},e={locked:false};
const ctx={console,window:null,document:{createElement(){return element()},getElementById(id){return id==='exControls'?c:{}},body:{}},
 AndroidVoice:{manualCapture223(){return true},accuracy224(){return true},recognizeOffline220(id){calls.push(['start',id])},setupOffline220(id){calls.push(['setup',id])},finishOffline221(id){calls.push(['finish',id])},cancelOffline220(id){calls.push(['cancel',id])},recognizeSpeech(id){calls.push(['online',id])}},
 MutationObserver:class{observe(){} disconnect(){}},t:(en,tj,ru)=>en,norm13:x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),grade13:(...x)=>graded.push(x)};
ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);
ctx.speech219(c,e,'It is cold today.',(label,fn)=>{const b={label,textContent:label,disabled:false,hidden:false,click(){if(!this.disabled)fn()}};buttons.push(b);return b});
const button=label=>buttons.find(b=>b.label.includes(label));const info=children[0];
const panel=children.find(x=>x.className==='recording222'),card=panel.children[0];
assert(panel.hidden);assert(button('Finish speaking').hidden);assert.equal(card.children[0].textContent,'It is cold today.');assert.equal(card.children[1].textContent,'🎙️');
button('Download English model').click();let id=calls.at(-1)[1];assert.equal(calls.at(-1)[0],'setup');
ctx.offlineSetup220(id,'downloading',40);assert.match(info.textContent,/40%/);
ctx.offlineSetup220(id,'installing',100);assert.match(info.textContent,/Installing/);
assert(button('Speak offline').disabled);
ctx.offlineSetup220(id,'ready',100);assert.match(info.textContent,/ready/);assert(!button('Speak offline').disabled);
button('Speak offline').click();id=calls.at(-1)[1];assert.equal(calls.at(-1)[0],'start');assert(!panel.hidden);assert.equal(panel.dataset.state,'checking');assert.match(card.children[2].textContent,/Preparing/);assert(button('Finish speaking').hidden);
ctx.offlineState220(id,'listening');assert(!button('Finish speaking').hidden);assert.equal(panel.dataset.state,'listening');assert.equal(card.children[2].textContent,'Speak now');
button('Finish speaking').click();assert.equal(calls.at(-1)[0],'finish');assert.equal(panel.dataset.state,'processing');assert(button('Finish speaking').hidden);
ctx.speechResult219(id,['it is cool today','it is cold today','it is called today'],'');assert.equal(graded.length,0);assert(button('Finish speaking').hidden);assert(!panel.hidden);assert.equal(panel.dataset.state,'correct');assert.match(card.children[3].textContent,/Matching interpretation: it is cold today/);assert.match(card.children[3].textContent,/First interpretation: it is cool today/);button('Continue').click();assert.equal(graded.length,1);assert(panel.hidden);
button('Speak offline').click();id=calls.at(-1)[1];ctx.offlineState220(id,'listening');ctx.speechResult219(id,['it is cool today','it is cold tonight'],'');assert.equal(graded.length,1);assert.match(info.textContent,/Check this word: cold \(heard: cool\)/);assert.match(info.textContent,/No points lost/);assert(!panel.hidden);assert.equal(panel.dataset.state,'retry');assert.equal(button('Continue').textContent,'Try again');button('Continue').click();id=calls.at(-1)[1];assert.equal(calls.at(-1)[0],'start');assert.equal(panel.dataset.state,'checking');button('Cancel listening').click();ctx.speechResult219(id,[],'cancelled');assert(panel.hidden);
button('Speak offline').click();id=calls.at(-1)[1];button('Cancel listening').click();assert.equal(calls.at(-1)[0],'cancel');ctx.speechResult219(id,[],'cancelled');assert(!button('Speak offline').disabled);assert(panel.hidden);
button('Speak online').click();id=calls.at(-1)[1];assert.equal(calls.at(-1)[0],'online');assert(panel.hidden);ctx.speechResult219(id,['it is cold today'],'');assert.equal(graded.length,2);
button('Speak offline').click();id=calls.at(-1)[1];ctx.speechResult219(id,[],'no-speech');assert(!panel.hidden);assert.equal(panel.dataset.state,'retry');button('Cancel listening').click();assert(panel.hidden);
console.log('Accuracy UI tests passed: verified alternative match, single-word feedback, manual finish, retry, cancellation and model setup');
