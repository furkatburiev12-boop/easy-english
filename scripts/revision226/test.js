const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'speech.js'),'utf8');
function scenario(){
 const buttons=[],children=[],calls=[],graded=[],observers=[],e={locked:false,pos:0};
 const element=()=>({children:[],dataset:{},hidden:false,textContent:'',style:{},setAttribute(){},addEventListener(){},append(...items){this.children.push(...items)}});
 const c={append(...items){children.push(...items)},querySelectorAll(){return buttons}};
 const feedback={textContent:''};let current=c;let advances=0,scrolled=0,highlighted=false;
 const next={hidden:true,disabled:false,classList:{add(x){highlighted=x==='speechNext226'}},scrollIntoView(){scrolled++},click(){if(!this.hidden&&e.locked){advances++;e.pos++;e.locked=false;this.hidden=true;current={};}}};
 const ctx={console,window:null,document:{createElement(){return element()},getElementById(id){return id==='exControls'?current:id==='exNext'?next:id==='exFeedback'?feedback:{}},body:{}},
 AndroidVoice:{manualCapture223(){return true},accuracy224(){return true},recognizeOffline220(id){calls.push(['start',id])},setupOffline220(id){calls.push(['setup',id])},finishOffline221(id){calls.push(['finish',id])},cancelOffline220(id){calls.push(['cancel',id])},recognizeSpeech(id){calls.push(['online',id])}},
 MutationObserver:class{constructor(fn){this.fn=fn;this.connected=true;observers.push(this)}observe(){}disconnect(){this.connected=false}},t:(en,tj,ru)=>en,norm13:x=>x.toLowerCase().replace(/[^a-z0-9 ]/g,'').trim(),grade13:(a,b)=>{if(e.locked)return;e.locked=true;graded.push([a,b]);feedback.textContent='✓ +5 XP';buttons.forEach(b=>b.disabled=true);next.hidden=false}};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(source,ctx);
 ctx.speech219(c,e,'It is cold today.',(label,fn)=>{const b={label,textContent:label,style:{},disabled:false,hidden:false,click(){if(!this.disabled)fn()}};buttons.push(b);return b});
 const button=label=>buttons.find(b=>b.label.includes(label));
 const panel=children.find(x=>x.className==='recording222'),card=panel.children[0],info=children[0];
 return {ctx,button,buttons,calls,graded,panel,card,info,e,next,feedback,get advances(){return advances},get scrolled(){return scrolled},get highlighted(){return highlighted},flush(){for(const o of observers)if(o.connected)o.fn()}};
}
{
 const x=scenario(); x.button('Speak offline').click();let id=x.calls.at(-1)[1];x.ctx.offlineState220(id,'listening');x.button('Finish speaking').click();assert.equal(x.calls.at(-1)[0],'finish');
 x.ctx.speechResult219(id,['it is cool today','it is cold today'],'');assert.equal(x.graded.length,0);assert.equal(x.panel.dataset.state,'correct');assert.equal(x.button('Next (+5 XP)').textContent,'Next (+5 XP)');
 x.button('Next (+5 XP)').click();assert.equal(x.graded.length,1);assert.equal(x.advances,1);assert(x.panel.hidden);
 x.button('Next (+5 XP)').click();assert.equal(x.graded.length,1);assert.equal(x.advances,1);x.flush();
}
{
 const x=scenario();x.button('Speak offline').click();let id=x.calls.at(-1)[1];x.ctx.speechResult219(id,['it is cool today'],'');assert.equal(x.panel.dataset.state,'retry');assert.match(x.info.textContent,/Check this word: cold/);assert.equal(x.button('Next (+5 XP)').textContent,'Try again');
 x.button('Next (+5 XP)').click();id=x.calls.at(-1)[1];assert.equal(x.calls.at(-1)[0],'start');assert.equal(x.advances,0);x.button('Cancel listening').click();x.ctx.speechResult219(id,[],'cancelled');assert(x.panel.hidden);
}
{
 const x=scenario();x.button('Speak online').click();let id=x.calls.at(-1)[1];x.ctx.speechResult219(id,['it is cold today'],'');assert(x.e.locked);assert(!x.next.hidden);x.flush();assert(x.buttons.every(b=>b.hidden&&b.style.display==='none'));assert(x.highlighted);assert.equal(x.scrolled,1);x.next.click();assert.equal(x.advances,1);
}
{
 const x=scenario(); x.e.locked=true;x.next.hidden=false;x.flush();assert(x.info.hidden);assert(x.buttons.every(b=>b.hidden));assert(x.highlighted);assert.equal(x.scrolled,1);
}
{
 const x=scenario();x.button('Download English model').click();let id=x.calls.at(-1)[1];x.ctx.offlineSetup220(id,'installing',100);assert.match(x.info.textContent,/Installing/);x.ctx.offlineSetup220(id,'ready',100);assert(!x.button('Speak offline').disabled);
}
console.log('Speaking flow tests passed: one-tap Next with XP, alternative match, retry, cancellation, online/unscored collapse and model setup');
