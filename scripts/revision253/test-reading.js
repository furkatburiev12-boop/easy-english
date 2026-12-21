const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib'),vm=require('node:vm');
const [base,update,bankFile,planFile]=process.argv.slice(2);
const old=fs.readFileSync(base,'utf8'),now=fs.readFileSync(update,'utf8'),bank=JSON.parse(fs.readFileSync(bankFile,'utf8')),plan=JSON.parse(fs.readFileSync(planFile,'utf8'));
const cut=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return s.slice(i,j)};
const unpack246=b64=>JSON.parse(zlib.inflateSync(Buffer.from(b64,'base64')).toString());
const extract=(s,key)=>{let m=s.match(new RegExp('(?:const|var) '+key+'=unpack246\\("([^"]+)"\\);'));assert(m,key);return unpack246(m[1])};
assert.deepEqual(extract(now,'readingBank253'),bank);
assert.equal(Object.keys(bank).length,12);
assert.equal(cut(old,'const data=','const units='),cut(now,'const data=','const units='));
for(const [a,b] of [['const ipa201=','const wordRow201='],['const ex206=','const ready206='],['const grammar14=','s.examHistory14='],['const readingBank173=','const oldLesson172=']])assert.equal(cut(old,a,b),cut(now,a,b),a);
const data=eval(cut(old,'const data=','const units=')+'\ndata');
assert.equal(data.reduce((n,u)=>n+u[1].split(';').length,0),6000);
const units=data.map(u=>({name:u[0].split('|'),w:u[1].split(';').map(x=>x.split('|')),reading:u[5],q:u[6],opts:u[7].split('|')}));
const before=extract(old,'packAudio236'),after=extract(now,'packAudio236');
const keys=new Set(Object.values(plan).flat().map(p=>p.key));assert.equal(keys.size,107);
for(const g of ['female','male']){
 for(const [w,url] of Object.entries(before[g]))assert.equal(after[g][w],url,w);
 assert.equal(Object.keys(after[g]).length,Object.keys(before[g]).length+107);
 for(const key of keys)assert(/^audio-packs\/[a-f0-9]{64}\/(female|male)\/[0-9]{5}\.mp3$/.test(after[g][key]),key);
}
for(const name of ['b1Sequence250','b2Sequence251','c1Sequence252'])assert.deepEqual(extract(now,name),extract(old,name));
assert.deepEqual(extract(now,'a1ReadSequence253'),Object.fromEntries(Object.entries(plan).map(([t,p])=>[t,p.map(x=>x.key)])));
for(const [i,e] of Object.entries(bank)){
 assert(e.passage.split(/\s+/).length>=60&&e.passage.split(/\s+/).length<=85);
 assert.equal(e.questions.length,8);
 assert.deepEqual(e.questions.map(q=>q.kind),['detail','detail','detail','detail','detail','truefalse','truefalse','word']);
 assert(e.questions.filter(q=>q.kind==='truefalse').some(q=>q.answer==='True'));
 assert(e.questions.filter(q=>q.kind==='truefalse').some(q=>q.answer==='False'));
 for(const q of e.questions){assert(q.prompt.trim()&&q.why.trim()&&q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.kind==='truefalse'?2:3)}
 assert.equal(plan[e.passage.toLowerCase()].map(p=>p.text).join(' '),e.passage);
}
console.log('Verified all 6,000 preserved vocabulary entries and previous lesson banks, 12 A1 passages and 96 questions, 107 audio segments in both voices.');
// Reading screen: lightweight DOM harness exercises the actual event handlers.
let elements={},markup='',oldCalls=[],completions=[],audioCalls=[],sounds=[],paused=0,cancelled=0,homeCalls=0;
function node(tag='div'){
 const e={tag,textContent:'',children:[],hidden:false,disabled:false,attrs:{},classes:[],classList:{add(x){e.classes.push(x)}},append(child){e.children.push(child)},querySelectorAll(t){return e.children.filter(c=>c.tag===t)},setAttribute(k,v){e.attrs[k]=v}};
 return e;
}
function mockShow(h){
 markup=h;elements={};
 for(const m of h.matchAll(/<(\w+)[^>]*id="([^"]+)"[^>]*>/g)){const e=node(m[1]);e.hidden=/\bhidden\b/.test(m[0]);elements[m[2]]=e}
}
const ctx={console,readingBank253:bank,units,s:{lang:1,done:[]},lesson:(i,j)=>oldCalls.push([i,j]),show:mockShow,document:{getElementById:k=>elements[k],createElement:t=>node(t)},shuffle:a=>Array.from(a).reverse(),t:(...a)=>a[ctx.s.lang],fx:k=>sounds.push(k),speechToken203:0,player203:null,window:{speechSynthesis:{cancel(){cancelled++}}},speak(value){audioCalls.push(value);ctx.speechToken203++;ctx.player203={pause(){paused++}}},home(){homeCalls++;ctx.show('<article id="home"></article>')},complete(i,j){completions.push([i,j]);ctx.s.done.push(i+'-'+j);ctx.show('<article id="home"></article>')}};
vm.createContext(ctx);vm.runInContext(cut(now,'// Reusable reading exercise.','\n</script></html>'),ctx);
function click(id){const e=elements[id];assert(e,id);assert.equal(typeof e.onclick,'function',id);e.onclick()}
ctx.lesson(0,1);ctx.lesson(12,4);assert.deepEqual(oldCalls,[[0,1],[12,4]]);
for(let i=0;i<12;i++){
 const entry=bank[String(i)];ctx.s.lang=i%3;
 ctx.lesson(i,4);assert.equal(elements.readText253.textContent,entry.passage);
 assert.equal(elements.readTitle253.textContent,units[i].name[ctx.s.lang]);
 click('readListen253');assert.equal(audioCalls.at(-1),entry.passage);
 const prev=paused;click('readStart253');assert.equal(paused,prev+1);
 for(let j=0;j<entry.questions.length;j++){
  const q=entry.questions[j];assert.equal(elements.readQuestion253.textContent,q.prompt);
  assert.equal(elements.readText253.textContent,entry.passage);assert.equal(elements.readProgress253.value,j);
  assert(elements.readNext253.hidden);const savedNext=elements.readNext253;
  savedNext.onclick();assert.equal(elements.readQuestion253.textContent,q.prompt,'Cannot advance without correct answer');
  const bs=elements.readOptions253.children;assert.equal(bs.length,q.options.length);
  if(j===0){const wrong=bs.find(b=>b.textContent!==q.answer);wrong.onclick();assert(wrong.disabled);assert(elements.readNext253.hidden);assert.equal(sounds.at(-1),'wrong')}
  const correct=bs.find(b=>b.textContent===q.answer);correct.onclick();assert(correct.classes.includes('readingCorrect253'));assert(bs.every(b=>b.disabled));assert(!elements.readNext253.hidden);assert.equal(elements.readProgress253.value,j+1);
  assert(elements.readFeedback253.textContent.includes(q.why));correct.onclick();
  click('readNext253');
 }
 assert.match(elements.readScore253.textContent,/7 \/ 8$/);assert.equal(elements.readCompleteProgress253.value,8);
 let finish=elements.readFinish253;finish.onclick();finish.onclick();assert.deepEqual(completions.at(-1),[i,4]);assert.equal(completions.length,i+1);
}
ctx.lesson(0,4);click('readListen253');const prev=paused;click('readBack253');assert.equal(paused,prev+1);assert.equal(homeCalls,1);assert.equal(completions.length,12);
ctx.lesson(0,4);click('readListen253');ctx.show('<article id="profile"></article>');assert.equal(paused,prev+2);assert.equal(completions.length,12);
console.log('Reading UI verified: all 12 full runs, three languages, audio stop, incorrect-answer retry, first-attempt score, one completion, safe exit and previous-level fallback.');
// Test actual exam bank, keeping the number and types of questions the same.
const examSource=s=>cut(s,'function bank14(l,n)','function menu14()');
const examCtx={units,bounds14:[0,12,32,52,72,92],grammar14:Array.from({length:5},()=>[['Choose ___','a','b','c']]),s:{lang:1},readingBank253:bank,shuffle:a=>Array.from(a)};
// Function declaration hoisting would alias both, so evaluate separately for old versus updated.
const query=s=>{const c={...examCtx};vm.createContext(c);vm.runInContext(examSource(s),c);return [0,1,2,3,4].map(l=>JSON.parse(JSON.stringify(c.bank14(l,3))))};
const prevExam=query(old),nextExam=query(now);
for(let l=0;l<5;l++){
 assert.equal(prevExam[l].length,nextExam[l].length);
 assert.deepEqual(prevExam[l].filter(q=>q.k!==2),nextExam[l].filter(q=>q.k!==2));
 if(l!==0)assert.deepEqual(prevExam[l],nextExam[l]);
 else for(const q of nextExam[l].filter(q=>q.k===2)){const entry=Object.values(bank).find(e=>e.passage===q.passage);assert(entry);assert(entry.questions.some(x=>x.prompt===q.p&&x.answer===q.a))}
}
console.log('Verified upgraded A1 examination passages; all question counts, other levels and scoring inputs unchanged.');
// Verify real sequence playback logic and speed settings, including interruption.
const get=s=>eval(cut(s,'const voice203=','const oldSpeak203=')+'\n'+cut(s,'const hdAudio234=',';speak=function(value){let token=++speechToken203')+';\n({voice203,male203,hdAudio234,hdAudio236,packAudio236})');
const maps=get(now);
let created=[];
const audioCtx={console,unpack246,...maps,s:{voice203:'female',slow203:false},player203:null,speechToken203:0,speak:null,oldSpeak203:()=>{throw Error('Unexpected platform voice fallback')},window:{speechSynthesis:{cancel(){}}},Audio:class{constructor(url){this.url=url;created.push(this)}pause(){this.paused=true}play(){return Promise.resolve()}}};
vm.createContext(audioCtx);vm.runInContext(cut(now,'speak=function(value){let token=++speechToken203',';;const ex206='),audioCtx);
for(const g of ['female','male'])for(const slow of [false,true])for(const [sentence,segments] of Object.entries(plan)){
 audioCtx.s.voice203=g;audioCtx.s.slow203=slow;audioCtx.speak(sentence);
 for(const p of segments){const a=audioCtx.player203;assert.equal(a.url,after[g][p.key]);assert.equal(a.playbackRate,slow?0.88:1);a.onended()}
 assert.equal(audioCtx.player203,null);
}
let [a,b]=Object.keys(plan);audioCtx.speak(a);let stale=audioCtx.player203;audioCtx.speak(b);let current=audioCtx.player203;assert(stale.paused);stale.onended();assert.equal(audioCtx.player203,current);
for(const name of ['b1Sequence250','b2Sequence251','c1Sequence252']){
 for(const [sentence,segments] of Object.entries(extract(old,name))){
  audioCtx.speak(sentence);
  for(const key of segments){let player=audioCtx.player203;assert.equal(player.url,after.male[key]);player.onended()}
  assert.equal(audioCtx.player203,null);
 }
}
console.log('Offline audio sequence playback verified: 12 A1 texts, both voices, two speeds, cancellation and all prior B1-C1 sequences.');
