const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib'),vm=require('node:vm');
const [base,update,reviewFile,planFile]=process.argv.slice(2);
const old=fs.readFileSync(base,'utf8'),now=fs.readFileSync(update,'utf8'),review=JSON.parse(fs.readFileSync(reviewFile,'utf8')),plan=JSON.parse(fs.readFileSync(planFile,'utf8'));
const cut=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return s.slice(i,j)};
const unpack246=b64=>JSON.parse(zlib.inflateSync(Buffer.from(b64,'base64')).toString());
const get=s=>eval(cut(s,'const data=','const units=')+'\n'+cut(s,'const ipa201=','const wordRow201=')+'\n'+cut(s,'const voice203=','const oldSpeak203=')+'\n'+cut(s,'const hdAudio234=',';speak=function(value){let token=++speechToken203')+';\n'+cut(s,'const ex206=','const ready206=')+'\n'+cut(s,'const grammar14=','s.examHistory14=Array.isArray')+'\n({data,ipa201,ex206,second207,voice203,male203,hdAudio234,hdAudio236,packAudio236,grammar14,a1Review247,a2Review249,b1Review250,b2Review251,review:typeof c1Review252==="undefined"?null:c1Review252})');
const before=get(old),after=get(now);
assert.deepEqual(after.review,review);
assert.deepEqual(after.a1Review247,before.a1Review247);
assert.deepEqual(after.a2Review249,before.a2Review249);
assert.deepEqual(after.b1Review250,before.b1Review250);
assert.deepEqual(after.b2Review251,before.b2Review251);
assert.deepEqual(after.data.slice(0,72),before.data.slice(0,72));
assert.deepEqual(after.grammar14[0],before.grammar14[0]);
assert.deepEqual(after.grammar14[1],before.grammar14[1]);
assert.deepEqual(after.grammar14[2],before.grammar14[2]);
assert.deepEqual(after.grammar14[3],before.grammar14[3]);
assert.deepEqual(after.grammar14[4],review.quiz);
for(const k of ['ipa201','ex206','second207','voice203','male203','hdAudio234','hdAudio236'])assert.deepEqual(after[k],before[k],k);
const sentences=new Set(after.data.slice(72,92).flatMap(u=>[u[2],u[4],u[5]]).map(x=>x.trim().toLowerCase()));
assert.equal(sentences.size,60);assert.deepEqual(new Set(Object.keys(plan)),sentences);
const keys=new Set(Object.values(plan).flat().map(p=>p.key));assert.equal(keys.size,102);keys.add("communiqué");
for(const g of ['female','male']){
 for(const [w,url] of Object.entries(before.packAudio236[g]))assert.equal(after.packAudio236[g][w],url,'Old pack route '+w);
 assert.equal(Object.keys(after.packAudio236[g]).length,Object.keys(before.packAudio236[g]).length+103);
 for(const sentence of keys)assert(/^audio-packs\/[a-f0-9]{64}\/(female|male)\/[0-9]{5}\.mp3$/.test(after.packAudio236[g][sentence]),sentence);
}
const rows=u=>u[1].split(';').map(x=>x.split('|'));
const words=new Set(),topicWords=new Set(),counts=[0,0,0,0,0],levels=[0,12,32,52,72,92];
let ipas=0,translations=0,exampleCards=0;
for(let i=0;i<92;i++){
 const a=rows(before.data[i]),b=rows(after.data[i]);const l=levels.findIndex((x,j)=>j<5&&i>=x&&i<levels[j+1]);counts[l]+=b.length;
 assert.equal(a.length,b.length);
 for(let j=0;j<b.length;j++){
  const w=b[j],key=w[0].toLowerCase(),topicKey=i+':'+key;
  assert.equal(w[0],a[j][0]);assert(w.length===3&&w.every(x=>x.trim()));
  if(i>=72&&i<92){
   words.add(key);topicWords.add(topicKey);
   assert.deepEqual(w.slice(1),review.translations[topicKey]||a[j].slice(1));
   if(review.ipa[key])ipas++;if(review.translations[topicKey])translations++;if(review.examples[topicKey])exampleCards++;
   assert((review.ipa[key]||after.ipa201[key])?.trim());
   const pair=review.examples[topicKey]||[after.ex206[key],after.second207[key]];
   assert.equal(pair.length,2);assert.notEqual(pair[0][0],pair[1][0]);
   for(const p of pair)assert(p.length===3&&p.every(x=>typeof x==='string'&&x.trim()),key);
   for(const g of ['female','male']){
    const oldMap=g==='female'?after.voice203:after.male203;
    assert(after.packAudio236[g][key]||oldMap[key]||after.hdAudio234[g][key]||after.hdAudio236[g][key],'Missing offline voice '+g+' '+key);
   }
  }else assert.deepEqual(w,a[j]);
 }
 if(i>=72&&i<92){
  assert.deepEqual(after.data[i].map((x,j)=>j===1||j===3?null:x),before.data[i].map((x,j)=>j===1||j===3?null:x));
  assert.deepEqual(after.data[i][3].split('|'),review.grammar[i-72]);
  const [right,...wrong]=after.data[i][7].split('|');assert(right&&wrong.every(x=>x!==right)&&new Set(wrong).size===wrong.length);
 }
}
assert.deepEqual(counts,[600,900,1200,1500,1800]);assert.equal(words.size,1792);
for(const key of Object.keys(review.ipa))assert(words.has(key));
for(const key of Object.keys(review.translations).concat(Object.keys(review.examples)))assert(topicWords.has(key));
for(const q of review.quiz)assert(q.length===4&&q[0].includes('___')&&new Set(q.slice(1)).size===3);
assert(!review.ipa.schedule);assert.equal(after.ipa201.schedule,before.ipa201.schedule);
console.log('C1 model verified:',counts,words.size+' distinct C1 headwords;',ipas+' card IPA fixes;',translations+' card translation fixes;',exampleCards+' revised example cards; 20 grammar rules, 40 quiz questions. All other levels and headwords unchanged.');
const units=after.data.map(u=>({name:u[0].split('|'),w:rows(u),example:u[2],grammar:u[3].split('|'),dialog:u[4],reading:u[5],q:u[6],opts:u[7].split('|')}));
function el(tag,txt=''){return {tag,textContent:txt,children:[],style:{},html:[],append(x){this.children.push(x)},insertAdjacentHTML(_,html){this.html.push(html)}}}
const root=el('root');Object.defineProperty(root,'innerHTML',{set(){this.children=[];this.html=[]}});
const q={value:''},s={lang:1,saved:['change']};
const ctx={units,s,console,document:{getElementById:n=>n==='results206'?root:q,createElement:tag=>el(tag)},t:(en,tg,ru)=>[en,tg,ru][s.lang],window:{scrollTo(){}},a1Review247:after.a1Review247,a2Review249:after.a2Review249,b1Review250:after.b1Review250,b2Review251:after.b2Review251,c1Review252:review,ipa201:after.ipa201,ex206:after.ex206,second207:after.second207,wordRow:w=>'<b>'+w[0]+'</b>',levels206:['A1','A2','B1','B2','C1'],vl206:0,vt206:-1,vs206:false,vp206:0};
vm.createContext(ctx);
vm.runInContext(cut(now,'const wordRow201=','const voice203=')+'\n'+cut(now,'const ready206=',';let vl206')+';\n'+cut(now,'function lev206(','function nav206(')+'\n'+cut(now,'function el206(','function vocab206(')+'\n'+cut(now,'function render206()','home();;const missing210'),ctx);
const cards=()=>root.children.filter(x=>x.tag==='section');
const text=x=>[x.textContent,...x.children.flatMap(text)].filter(Boolean);
function run(level,query,language,saved=false,topic=-1,page=0){ctx.vl206=level;ctx.vt206=topic;ctx.vs206=saved;ctx.vp206=page;q.value=query;s.lang=language;ctx.render206();return root.children[0].textContent;}
assert.match(run(4,'',1),/^1800 /);assert.equal(cards().length,30);
assert.match(run(4,'',1,false,-1,59),/^1800 /);assert.equal(cards().length,30);
assert.match(run(-1,'',1),/^6000 /);
run(4,'misinformation',2,false,89);
let card=cards().find(c=>c.html[0].includes('<b>misinformation</b>'));assert(card);
assert(text(card).includes('Человек может распространять недостоверную информацию, не осознавая её ложности.'));
run(4,'disinformation',1,false,89);
card=cards().find(c=>c.html[0].includes('<b>disinformation</b>'));assert(card);
assert(text(card).includes('Маълумоти бардурӯғи қасдӣ барои гумроҳ кардани аудитория паҳн мешавад.'));
run(4,'sample',1,false,73);card=cards().find(c=>c.html[0].includes('<b>sample</b>'));assert(card);
assert(text(card).includes('Гурӯҳи интихобии таҳқиқот иштирокчиёнро аз панҷ минтақа дар бар гирифт.'));
run(4,'communiqué',1,false,76);card=cards().find(c=>c.html[0].includes('<b>communiqué</b>'));assert(card);
assert(card.html[0].includes('/kəˈmjuːnɪkeɪ/'));
run(3,'liability',1,false,63);card=cards().find(c=>c.html[0].includes('<b>liability</b>'));assert(card);
assert(text(card).includes("The contract defines each party's liability."));
run(2,'vacancy',1,false,32);card=cards().find(c=>c.html[0].includes('<b>vacancy</b>'));assert(text(card).includes('The company has a vacancy for a driver.'));
run(1,'change',1,false,16);card=cards().find(c=>c.html[0].includes('<b>change</b>'));assert(text(card).includes('Here is your change.'));
run(0,'train',1);card=cards().find(c=>c.html[0].includes('<b>train</b>'));assert(text(card).includes('I go to work by train.'));
run(3,'compromise',1,false,52);card=cards().find(c=>c.html[0].includes('<b>compromise</b>'));assert(card.html[0].includes('/ˈkɒmprəmaɪz/'));
console.log('Dictionary UI verified: C1 count, pagination, three languages and topic filter, misinformation and disinformation distinctions, sample and communiqué, prior A1-A2-B1-B2 corrections.');

const playerSource=cut(now,'speak=function(value){let token=++speechToken203',';;const ex206=');
let created=[];
const audioCtx={console,unpack246,voice203:after.voice203,male203:after.male203,hdAudio234:after.hdAudio234,hdAudio236:after.hdAudio236,packAudio236:after.packAudio236,s:{voice203:'female',slow203:false},player203:null,speechToken203:0,speak:null,oldSpeak203:()=>{throw Error('Unexpected platform fallback')},window:{speechSynthesis:{cancel(){}}},Audio:class{constructor(url){this.url=url;created.push(this)}pause(){this.paused=true}play(){return Promise.resolve()}}};
vm.createContext(audioCtx);vm.runInContext(playerSource,audioCtx);
for(const g of ['female','male'])for(const slow of [false,true])for(const [sentence,segments] of Object.entries(plan)){
 audioCtx.s.voice203=g;audioCtx.s.slow203=slow;audioCtx.speak(sentence);
 for(const p of segments){const a=audioCtx.player203;assert.equal(a.url,after.packAudio236[g][p.key]);assert.equal(a.playbackRate,slow?0.88:1);a.onended();}
 assert.equal(audioCtx.player203,null);
}
let passages=Object.entries(plan).filter(([_,p])=>p.length>1);
audioCtx.speak(passages[0][0]);let stale=audioCtx.player203;audioCtx.speak(passages[1][0]);let current=audioCtx.player203;assert(stale.paused);stale.onended();assert.equal(audioCtx.player203,current);
audioCtx.speak('I visited my friend yesterday.');assert(current.paused);assert.equal(audioCtx.player203.url,after.packAudio236.male['i visited my friend yesterday.']);current.onended();assert.equal(audioCtx.player203.url,after.packAudio236.male['i visited my friend yesterday.']);
// Previous B1 and B2 playback and every mapping are unchanged.
for(const g of ["female","male"]){audioCtx.s.voice203=g;audioCtx.speak("communiqué");assert.equal(audioCtx.player203.url,after.packAudio236[g]["communiqué"]);}
for(const name of ["b1Sequence250","b2Sequence251"]){
const priorMap=JSON.parse(zlib.inflateSync(Buffer.from(old.match(new RegExp('const '+name+'=unpack246\\("([^"]+)"\\);'))[1],'base64')).toString());
const newMap=JSON.parse(zlib.inflateSync(Buffer.from(now.match(new RegExp('const '+name+'=unpack246\\("([^"]+)"\\);'))[1],'base64')).toString());
assert.deepEqual(newMap,priorMap);
for(const [sentence,segments] of Object.entries(priorMap)){
 audioCtx.speak(sentence);
 for(const key of segments){let a=audioCtx.player203;assert.equal(a.url,after.packAudio236.male[key]);a.onended();}
 assert.equal(audioCtx.player203,null);
}
}
console.log('Offline sequence playback verified: all 60 C1 lesson texts, communiqué, both voices and speeds, cancellation, prior B1, B2 and A2 playback.');
