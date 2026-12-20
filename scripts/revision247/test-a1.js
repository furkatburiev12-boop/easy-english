const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib'),vm=require('node:vm');
const [base,update,reviewFile]=process.argv.slice(2);
const old=fs.readFileSync(base,'utf8'),now=fs.readFileSync(update,'utf8'),review=JSON.parse(fs.readFileSync(reviewFile,'utf8'));
const cut=(s,a,b)=>{let i=s.indexOf(a),j=s.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return s.slice(i,j)};
const unpack246=b64=>JSON.parse(zlib.inflateSync(Buffer.from(b64,'base64')).toString());
const get=s=>eval(cut(s,'const data=','const units=')+'\n'+cut(s,'const ipa201=','const wordRow201=')+'\n'+cut(s,'const voice203=','const oldSpeak203=')+'\n'+cut(s,'const hdAudio234=',';speak=function(value){let token=++speechToken203')+';\n'+cut(s,'const ex206=','const ready206=')+'\n'+cut(s,'const grammar14=','s.examHistory14=Array.isArray')+'\n({data,ipa201,ex206,second207,voice203,male203,hdAudio234,hdAudio236,packAudio236,grammar14,review:typeof a1Review247==="undefined"?null:a1Review247})');
const before=get(old),after=get(now);
assert.deepEqual(after.review,review);
assert.deepEqual(after.data.slice(12),before.data.slice(12));
assert.deepEqual(after.grammar14.slice(1),before.grammar14.slice(1));
assert.deepEqual(after.grammar14[0],review.quiz);
for(const k of ['ipa201','ex206','second207','voice203','male203','hdAudio234','hdAudio236'])assert.deepEqual(after[k],before[k],k);
const sentences=new Set(after.data.slice(0,12).flatMap(u=>[u[2],u[4],u[5]]).map(x=>x.trim().toLowerCase()));
assert.equal(sentences.size,36);
for(const g of ['female','male']){
 for(const [w,url] of Object.entries(before.packAudio236[g]))assert.equal(after.packAudio236[g][w],url,'Old pack route '+w);
 assert.equal(Object.keys(after.packAudio236[g]).length,Object.keys(before.packAudio236[g]).length+36);
 for(const sentence of sentences)assert(/^audio-packs\/[a-f0-9]{64}\/(female|male)\/[0-9]{5}\.mp3$/.test(after.packAudio236[g][sentence]),sentence);
}
const rows=(u)=>u[1].split(';').map(x=>x.split('|'));
const words=new Set();const counts=[0,0,0,0,0];
const levels=[0,12,32,52,72,92];
let ipas=0,translations=0,exampleCards=0,missing=0;
for(let i=0;i<92;i++){
 const a=rows(before.data[i]),b=rows(after.data[i]);
 const l=levels.findIndex((x,j)=>j<5&&i>=x&&i<levels[j+1]);counts[l]+=b.length;
 assert.equal(a.length,b.length);
 for(let j=0;j<b.length;j++){
  const w=b[j],key=w[0].toLowerCase();
  assert.equal(w[0],a[j][0]);assert(w.length===3&&w.every(x=>x.trim()));
  if(i<12){
   words.add(key);
   assert.deepEqual(w.slice(1),review.translations[key]||a[j].slice(1));
   if(review.ipa[key])ipas++;
   if(review.translations[key])translations++;
   if(review.examples[key])exampleCards++;
   assert((review.ipa[key]||after.ipa201[key])?.trim());
   const pair=review.examples[key]||[after.ex206[key],after.second207[key]];
   assert.equal(pair.length,2);assert.notEqual(pair[0][0],pair[1][0]);
   for(const p of pair)assert(p.length===3&&p.every(x=>typeof x==='string'&&x.trim()),key);
   for(const g of ['female','male']){
    const oldMap=g==='female'?after.voice203:after.male203;
    const route=after.packAudio236[g][key]||oldMap[key]||after.hdAudio234[g][key]||after.hdAudio236[g][key];
    assert(route,'Missing offline voice '+g+' '+key);
   }
  }else assert.deepEqual(w,a[j]);
 }
 if(i<12){
  assert.deepEqual(after.data[i].map((x,j)=>j===1||j===3?null:x),before.data[i].map((x,j)=>j===1||j===3?null:x));
  assert.deepEqual(after.data[i][3].split('|'),review.grammar[i]);
  const [right,...wrong]=after.data[i][7].split('|');assert(right&&wrong.every(x=>x!==right)&&new Set(wrong).size===wrong.length);
  assert(after.data[i][5].toLowerCase().includes(right.toLowerCase()),'Reading answer not in passage '+i);
 }
}
assert.deepEqual(counts,[600,900,1200,1500,1800]);assert.equal(words.size,596);
for(const key of Object.keys(review.ipa).concat(Object.keys(review.translations),Object.keys(review.examples)))assert(words.has(key));
for(const q of review.quiz){assert(q.length===4&&q[0].includes('___')&&new Set(q.slice(1)).size===3)}
console.log('A1 model verified:',counts,words.size+' distinct A1 headwords;',ipas+' card IPA fixes;',translations+' card translation fixes;',exampleCards+' revised example cards; 12 grammar rules and 24 quiz questions. All previous audio maps and A2-C1 preserved.');
// Execute the actual dictionary renderer against the real 24.7 model.
// Minimal DOM implements only the data/rendering contract used by render206.
const units=after.data.map(u=>({name:u[0].split('|'),w:rows(u),example:u[2],grammar:u[3].split('|'),dialog:u[4],reading:u[5],q:u[6],opts:u[7].split('|')}));
function el(tag,txt=''){return {tag,textContent:txt,children:[],style:{},html:[],append(x){this.children.push(x)},insertAdjacentHTML(_,html){this.html.push(html)}}}
const root=el('root');Object.defineProperty(root,'innerHTML',{set(){this.children=[];this.html=[]}});
const q={value:''},s={lang:1,saved:['train']};
const ctx={units,s,console,document:{getElementById:n=>n==='results206'?root:q,createElement:tag=>el(tag)},t:(en,tg,ru)=>[en,tg,ru][s.lang],window:{scrollTo(){}},
 a1Review247:after.review,ipa201:after.ipa201,ex206:after.ex206,second207:after.second207,
 wordRow:(w)=>'<b>'+w[0]+'</b>',levels206:['A1','A2','B1','B2','C1'],vl206:0,vt206:-1,vs206:false,vp206:0};
vm.createContext(ctx);
vm.runInContext(cut(now,'const wordRow201=','const voice203=')+'\n'+cut(now,'const ready206=',';let vl206')+';\n'+cut(now,'function lev206(','function nav206(')+'\n'+cut(now,'function el206(','function vocab206(')+'\n'+cut(now,'function render206()','home();;const missing210'),ctx);
const cards=()=>root.children.filter(x=>x.tag==='section');
const text=x=>[x.textContent,...x.children.flatMap(text)].filter(Boolean);
function run(level,query,language,saved=false,topic=-1,page=0){ctx.vl206=level;ctx.vt206=topic;ctx.vs206=saved;ctx.vp206=page;q.value=query;s.lang=language;ctx.render206();return root.children[0].textContent;}
assert.match(run(0,'',1),/^600 /);assert.equal(cards().length,30);
assert.match(run(0,'',1,false,-1,19),/^600 /);assert.equal(cards().length,30);
assert.match(run(-1,'',1),/^6000 /);assert.equal(cards().length,30);
assert.match(run(0,'train',1),/^1 /);
assert(text(cards()[0]).includes('I go to work by train.'));
assert(text(cards()[0]).includes('Ман бо қатора ба кор меравам.'));
assert(cards()[0].html[0].includes('/treɪn/'));
assert.match(run(1,'train',1),/^/);
const trainA2=cards().find(c=>c.html[0].includes('<b>train</b>'));assert(trainA2);
assert(text(trainA2).includes('They train every morning.'));
run(0,'train',2,true);assert(text(cards()[0]).includes('Я езжу на работу на поезде.'));
run(0,'train',0);assert(!text(cards()[0]).includes('Ман бо қатора ба кор меравам.'));
run(0,'',1,false,11);assert.match(root.children[0].textContent,/^29 /);
run(0,'no-match-247',1);assert.match(root.children[0].textContent,/^0 /);
console.log('Dictionary UI verified: 600/6000 counts, pagination, level/topic/search/saved filters, 3 languages, corrected A1 train noun and existing A2 train verb.');

const playerSource=cut(now,'speak=function(value){let token=++speechToken203',';;const ex206=');
const audioCtx={console,voice203:after.voice203,male203:after.male203,hdAudio234:after.hdAudio234,hdAudio236:after.hdAudio236,packAudio236:after.packAudio236,s:{voice203:'female',slow203:false},player203:null,speechToken203:0,speak:null,
 oldSpeak203:()=>{throw Error('Unexpected platform fallback')},window:{speechSynthesis:{cancel(){}}},Audio:class{constructor(url){this.url=url}pause(){}play(){return Promise.resolve()}}};
vm.createContext(audioCtx);vm.runInContext(playerSource,audioCtx);
for(const g of ['female','male'])for(const slow of [false,true])for(const sentence of sentences){audioCtx.s.voice203=g;audioCtx.s.slow203=slow;audioCtx.speak(sentence);assert.equal(audioCtx.player203.url,after.packAudio236[g][sentence]);assert.equal(audioCtx.player203.playbackRate,slow?0.88:1);}
console.log('Offline player verified: both voices and both speeds for 36 A1 lesson sentences, dialogues and reading passages.');
