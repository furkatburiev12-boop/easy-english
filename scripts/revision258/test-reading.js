const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib'),vm=require('node:vm'),cp=require('node:child_process'),path=require('node:path');
const [base,update,baseDir,outDir,bankFile,planFile,audioFile]=process.argv.slice(2);
const old=fs.readFileSync(base,'utf8'),now=fs.readFileSync(update,'utf8'),manifest=JSON.parse(fs.readFileSync(path.join(baseDir,'lessons.json'),'utf8'));
const cut=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return s.slice(i,j)};
const unpack246=b64=>JSON.parse(zlib.inflateSync(Buffer.from(b64,'base64')).toString());
const extract=(s,key)=>{let m=s.match(new RegExp('(?:const|var) '+key+'=unpack246\\("([^"]+)"\\);'));assert(m,key);return unpack246(m[1])};
for(const [a,b] of [['const data=','const units='],['const ipa201=','const wordRow201='],['const ex206=','const ready206='],['const grammar14=','s.examHistory14='],['const readingBank173=','const oldLesson172='],['function bank14(l,n)','function menu14()']])assert.equal(cut(old,a,b),cut(now,a,b),a);
for(const k of ['b1Sequence250','b2Sequence251','c1Sequence252'])assert.deepEqual(extract(old,k),extract(now,k),k);
assert.equal(cut(old,'// Reading player and quiz.','\n</script></html>'),cut(now,'// Reading player and quiz.','\n</script></html>'));
const bank=extract(now,'readingBank253'),sequences=extract(now,'a1ReadSequence253'),routes=extract(now,'packAudio236');
const addBank=JSON.parse(fs.readFileSync(bankFile,'utf8')),addPlan=JSON.parse(fs.readFileSync(planFile,'utf8'));
assert.deepEqual(bank,{...extract(old,'readingBank253'),...addBank});
assert.equal(Object.keys(bank).length,92);
const originalAudio=JSON.parse(fs.readFileSync(audioFile,'utf8'));
const originalKeys=new Set(Object.values(addPlan).flat().map(p=>p.key));assert.equal(originalKeys.size,283);
const parts=Object.fromEntries([...originalKeys].map(k=>[k,Math.max(...['male','female'].map(g=>Buffer.from(originalAudio[g][k],'base64').length))>80000?[k+'-part1',k+'-part2']:[k]]));
assert.deepEqual(sequences,{...extract(old,'a1ReadSequence253'),...Object.fromEntries(Object.entries(addPlan).map(([t,p])=>[t,p.flatMap(x=>parts[x.key])]))});
const oldRoutes=extract(old,'packAudio236');
const newManifest=JSON.parse(fs.readFileSync(path.join(outDir,'lessons.json'),'utf8'));
assert.deepEqual(newManifest.packs.slice(0,-1),manifest.packs);
assert.equal(newManifest.packs.length,manifest.packs.length+1);
const keys=new Set(Object.values(parts).flat());assert(keys.size>=283&&keys.size<=566);
for(const g of ['male','female']){
 for(const [k,url] of Object.entries(oldRoutes[g]))assert.equal(routes[g][k],url,k);
 assert.equal(Object.keys(routes[g]).length,Object.keys(oldRoutes[g]).length+keys.size);
 for(const k of keys)assert(routes[g][k].startsWith('audio-packs/'+newManifest.packs.at(-1).sha256+'/'));
}
for(const [i,e] of Object.entries(addBank)){
 assert(Number(i)>=72&&Number(i)<92);assert(e.passage.split(/\s+/).length>=200&&e.passage.split(/\s+/).length<=240);
 assert.equal(e.questions.length,16);assert.deepEqual(e.questions.map(q=>q.kind),[...Array(12).fill('detail'),'truefalse','truefalse','word','word']);
 for(const q of e.questions){assert(q.prompt.trim()&&q.why.trim()&&q.options.includes(q.answer));assert.equal(new Set(q.options).size,q.kind==='truefalse'?2:3)}
 assert.equal(addPlan[e.passage.toLowerCase()].map(p=>p.text).join(' '),e.passage);
}
const data=eval(cut(now,'const data=','const units=')+'\ndata');
assert.equal(data.reduce((n,u)=>n+u[1].split(';').length,0),6000);
const units=data.map(u=>({name:u[0].split('|'),w:u[1].split(';').map(x=>x.split('|')),reading:u[5],q:u[6],opts:u[7].split('|')}));
const audioBytes=new Map();
for(const g of ['male','female'])for(const clips of Object.values(sequences))for(const k of clips){
 const route=routes[g][k];const [,sha,file1,file2]=route.split('/');
 const archive=path.join(sha===newManifest.packs.at(-1).sha256?outDir:baseDir,'audio-'+sha+'.zip');
 const bytes=cp.execFileSync('unzip',['-p',archive,file1+'/'+file2]);assert(bytes.length>1000&&bytes.length<=80000&&bytes.length%144===0);
 for(let i=0;i<bytes.length;i+=144)assert(bytes[i]===255&&bytes[i+1]===243&&bytes[i+2]===100);
 audioBytes.set(route,bytes);
}
assert.equal(audioBytes.size,1364+2*keys.size);
for(const g of ['male','female'])for(const k of originalKeys){
 const joined=Buffer.concat(parts[k].map(part=>audioBytes.get(routes[g][part])));
 assert(joined.equals(Buffer.from(originalAudio[g][k],'base64')), 'Lossless original MP3 sequence: '+g+' '+k);
}
console.log('Preserved 6,000 words, all A1-B2 questions and audio, 20 C1 reading texts, 320 questions and '+(2*keys.size)+' verified new compatible MPEG clips. All new packed MP3 streams match source bytes exactly.');
// Exam selection uses the expanded C1 passages, with identical counts and unchanged other sections.
const query=(source,bank)=>{let c={units,bounds14:[0,12,32,52,72,92],grammar14:Array.from({length:5},()=>[['Choose ___','a','b','c']]),s:{lang:1},readingBank253:bank,shuffle:a=>Array.from(a)};vm.createContext(c);vm.runInContext(cut(source,'function bank14(l,n)','function menu14()'),c);return [0,1,2,3,4].map(l=>JSON.parse(JSON.stringify(c.bank14(l,3))))};
const oldExam=query(old,extract(old,'readingBank253')),newExam=query(now,bank);
for(let l=0;l<5;l++){
 assert.equal(oldExam[l].length,newExam[l].length);
 assert.deepEqual(oldExam[l].filter(q=>q.k!==2),newExam[l].filter(q=>q.k!==2));
 if(l!==4)assert.deepEqual(oldExam[l],newExam[l]);
 else for(const q of newExam[l].filter(q=>q.k===2)){const e=Object.values(addBank).find(e=>e.passage===q.passage);assert(e);assert(e.questions.some(x=>x.prompt===q.p&&x.answer===q.a))}
}
console.log('Verified C1 exam passage upgrade with unchanged counts, scoring inputs and other levels.');
let elements={},markup='',oldCalls=[],completions=[],sounds=[],homeCalls=0,speechCancels=0,ttsCalls=0,created=[],revoked=[],objects=new Map(),objectCount=0,fetchCalls=0,windowEvents={},docEvents={},pendingFetch=null,failFetch=false,failPlay=false,deferPlay=false,playReject=null,scrollCalls=0;
const tick=()=>new Promise(r=>setImmediate(r));
function node(tag='div'){
 const e={tag,textContent:'',children:[],hidden:false,disabled:false,open:false,attrs:{},classes:[],classList:{add(x){e.classes.push(x)}},append(child){e.children.push(child)},querySelectorAll(t){return e.children.filter(c=>c.tag===t)},setAttribute(k,v){e.attrs[k]=v},scrollIntoView(){scrollCalls++}};
 return e;
}
function mockShow(h){
 markup=h;elements={};
 for(const m of h.matchAll(/<(\w+)[^>]*id="([^"]+)"[^>]*>/g)){const e=node(m[1]);e.hidden=/\bhidden\b/.test(m[0]);elements[m[2]]=e}
}
const ctx={console,readingBank253:bank,a1ReadSequence253:sequences,packAudio236:routes,units,s:{lang:1,done:[],voice203:'female',slow203:false},lesson:(i,j)=>oldCalls.push([i,j]),show:mockShow,document:{hidden:false,getElementById:k=>elements[k],createElement:t=>node(t),addEventListener(k,f){docEvents[k]=f}},shuffle:a=>Array.from(a).reverse(),t:(...a)=>a[ctx.s.lang],fx:k=>sounds.push(k),speechToken203:0,player203:null,window:{speechSynthesis:{cancel(){speechCancels++}},addEventListener(k,f){windowEvents[k]=f}},speak(){ttsCalls++;throw Error('Reading invoked generic speech')},AndroidVoice:{speak(){ttsCalls++;throw Error('Reading invoked native TTS')}},home(){homeCalls++;ctx.show('<article id="home"></article>')},complete(i,j){completions.push([i,j]);ctx.s.done.push(i+'-4');ctx.show('<article id="home"></article>')},AbortController,Blob,Uint8Array,URL:{
 createObjectURL(blob){let key='blob:test-'+(++objectCount);objects.set(key,blob);return key},revokeObjectURL(url){revoked.push(url);objects.delete(url)}
},fetch:async(url,{signal})=>{
 fetchCalls++;assert(audioBytes.has(url),url);
 if(pendingFetch)await pendingFetch;
 if(signal.aborted)throw Error('aborted');
 if(failFetch)return {ok:false};
 const b=audioBytes.get(url);return {ok:true,arrayBuffer:async()=>b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)};
},Audio:class{
 constructor(url){assert(objects.has(url));this.url=url;created.push(this);this.calls=0;this.paused=false}
 pause(){this.paused=true}
 removeAttribute(k){assert.equal(k,'src');this.released=true}
 load(){this.loaded=true}
 play(){this.calls++;if(failPlay)return Promise.reject(Error('playback denied'));if(deferPlay)return new Promise((r,j)=>{playReject=j});return Promise.resolve()}
}};
vm.createContext(ctx);vm.runInContext(cut(now,'// Reading player and quiz.','\n</script></html>'),ctx);
function click(id){const e=elements[id];assert(e,id);assert.equal(typeof e.onclick,'function',id);if(!e.disabled)e.onclick()}
async function ready(){
 for(let i=0;i<150&&elements.readListen253?.disabled;i++)await tick();
 assert(elements.readListen253&&!elements.readListen253.disabled,'Audio did not prepare');
}
async function verifyBlob(i,g){
 await ready();const n=created.length;click('readListen253');
 assert.equal(created.length,n+1);const a=created.at(-1);
 const expected=Buffer.concat(sequences[bank[i].passage.toLowerCase()].map(k=>audioBytes.get(routes[g][k])));
 assert(Buffer.from(await objects.get(a.url).arrayBuffer()).equals(expected),'Joined bytes must match original recording order exactly');
 assert.equal(a.calls,1);assert.equal(a.playbackRate,ctx.s.slow203?0.88:1);
 const ended=a.onended;click('readListen253');assert.equal(created.length,n+1);ended();assert(a.paused&&a.released&&a.loaded);assert.equal(created.length,n+1);
 return a;
}
(async()=>{
 ctx.lesson(0,1);ctx.lesson(92,4);assert.deepEqual(oldCalls,[[0,1],[92,4]]);
 for(const g of ['female','male'])for(let i=0;i<92;i++){
  ctx.s.voice203=g;ctx.s.lang=i%3;ctx.s.slow203=i%2===1;
  ctx.lesson(i,4);assert.equal(elements.readText253.textContent,bank[i].passage);
  await verifyBlob(i,g);click('readBack253');
 }
 assert.equal(objects.size,0);assert.equal(ttsCalls,0);
 // Stop, stale callbacks, rejected playback, background, navigation. None may restart or invoke TTS.
 ctx.s.lang=1;ctx.lesson(0,4);await ready();click('readListen253');let a=created.at(-1),stale=a.onended,n=created.length;
 click('readStop253');assert(a.paused&&a.released);stale();assert.equal(created.length,n);assert.equal(ttsCalls,0);
 click('readListen253');a=created.at(-1);n=created.length;ctx.document.hidden=true;docEvents.visibilitychange();assert(a.paused);ctx.document.hidden=false;assert.equal(created.length,n);
 for(const evt of ['blur','pagehide','freeze']){
  click('readListen253');a=created.at(-1);n=created.length;
  (windowEvents[evt]||docEvents[evt])();assert(a.paused&&a.released);assert.equal(created.length,n);
 }
 failPlay=true;click('readListen253');a=created.at(-1);await tick();assert(a.paused&&a.released);assert(elements.readAudioStatus254.textContent.includes('дастнорас'));assert.equal(ttsCalls,0);failPlay=false;
 deferPlay=true;click('readListen253');a=created.at(-1);const rejected=playReject;click('readStop253');click('readListen253');let current=created.at(-1);rejected(Error('late play rejection'));await tick();assert(!current.paused);deferPlay=false;
 ctx.show('<article id="profile"></article>');assert(current.paused&&current.released);assert.equal(objects.size,0);
 // Stop/exit while fetch is pending; late completion cannot create a blob or play.
 let resolve;pendingFetch=new Promise(r=>{resolve=r});ctx.lesson(0,4);assert(elements.readListen253.disabled);click('readStop253');resolve();pendingFetch=null;await tick();assert.equal(objects.size,0);assert(!elements.readListen253.disabled);
 click('readListen253');await ready();click('readBack253');assert.equal(objects.size,0);
 failFetch=true;ctx.lesson(0,4);await ready();assert(elements.readAudioStatus254.textContent.includes('дастнорас'));assert.equal(ttsCalls,0);failFetch=false;click('readListen253');await ready();click('readBack253');
 console.log('Verified 184 single-track byte-exact MP3 streams, selected voices/speed, one play per text, cancellation on Stop/navigation/background, fetch/play errors and stale callbacks. No native TTS or restart.');
 // Each answer locks and advances. Test all correct, mixed, all wrong and wrong final answer.
 for(let i=0;i<92;i++){
  const entry=bank[i];ctx.s.lang=i%3;ctx.lesson(i,4);click('readStart253');
  let score=0;
  for(let j=0;j<entry.questions.length;j++){
   const q=entry.questions[j];assert.equal(elements.readQuestion253.textContent,q.prompt);
   assert(elements.readNext253.hidden);elements.readNext253.onclick();assert.equal(elements.readQuestion253.textContent,q.prompt);
   const buttons=elements.readOptions253.children,correct=buttons.find(b=>b.textContent===q.answer),wrong=buttons.find(b=>b.textContent!==q.answer);
   const isCorrect=i%3===0||(i%3===1&&j%2===0);if(isCorrect)score++;
   elements.readDetails254.open=true;
   (isCorrect?correct:wrong).onclick();
   assert(buttons.every(b=>b.disabled));assert(correct.classes.includes('readingCorrect253'));
   if(!isCorrect){assert(wrong.classes.includes('readingWrong253'));assert(elements.readFeedback253.textContent.includes(q.answer))}
   assert(!elements.readNext253.hidden);assert.equal(elements.readProgress253.value,j+1);assert(!elements.readDetails254.open);
   correct.onclick();wrong.onclick();const staleNext=elements.readNext253;click('readNext253');staleNext.onclick();
  }
  assert(elements.readScore253.textContent.includes(score+' / '+entry.questions.length));assert(elements.readScore253.textContent.includes(Math.round(score*100/entry.questions.length)+'%'));
  assert(elements.readMistakes254.textContent.endsWith(String(entry.questions.length-score)));
  const finish=elements.readFinish253;finish.onclick();finish.onclick();
  assert.equal(completions.length,i+1);assert.deepEqual(completions.at(-1),[i,4]);assert.equal(objects.size,0);
 }
 assert.equal(scrollCalls,1136);assert.equal(ttsCalls,0);
 console.log('All 92 A1-C1 readings verified: Next after right AND wrong answers, correct answer highlighted, 1136 single-count questions, accurate 100%/50%/0% results and completion once.');
 // The older public speak() function refuses to use the segmented/native fallback for A1 reading.
 const source=cut(now,'const previousSpeak250=speak;',';;const ex206=');
 let fallback=0,delegated=0;
 const fallbackCtx={a1ReadSequence253:sequences,b1Sequence250:extract(now,'b1Sequence250'),b2Sequence251:extract(now,'b2Sequence251'),c1Sequence252:extract(now,'c1Sequence252'),readingBank253:bank,readingSession253:null,speak:()=>fallback++,playReadingAudio254:()=>delegated++};
 vm.createContext(fallbackCtx);vm.runInContext(source,fallbackCtx);
 fallbackCtx.speak(bank[72].passage);assert.equal(fallback,0);fallbackCtx.readingSession253={i:72};fallbackCtx.speak(bank[72].passage);assert.equal(delegated,1);fallbackCtx.speak('hello');assert.equal(fallback,1);
 console.log('Legacy reading calls cannot fall back to system TTS; regular vocabulary calls remain unchanged.');
})().catch(e=>{console.error(e);process.exit(1)});
