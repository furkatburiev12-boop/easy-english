const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let ids={},played=[],back=0,paused=0;
const node=tag=>({tag,children:[],textContent:'',set id(v){this._id=v;ids[v]=this},get id(){return this._id},append(...x){this.children.push(...x)}});
const state={voice203:'male',slow203:true,xp:395,done:['1']};
const ctx={s:state,console,window:{speechSynthesis:{cancel(){}}},speechToken203:0,player203:null,disconnectClarity232(){},nav206(){},settings229(){back++},show(html){ids={};for(const m of html.matchAll(/id="([^"]+)"/g)){const x=node('div');x.id=m[1]}},document:{getElementById:n=>ids[n],createElement:node},t:(en,tj,ru)=>tj,Audio:class{constructor(url){this.url=url;played.push(this)}pause(){paused++}play(){return Promise.resolve()}}};
vm.createContext(ctx);vm.runInContext(fs.readFileSync(process.argv[2],'utf8'),ctx);
ctx.voiceCompare233();
assert.equal(ids.voiceSentence233.textContent,'Three birds fly over the school.');
assert.equal(ids.voiceGroups233.children.length,2);
for(const key of ['ryan','thomas','george','sonia','libby','emma']){
 assert(ids['voiceSample233-'+key]);ids['voiceSample233-'+key].onclick();
 assert(played.at(-1).url.startsWith('data:audio/mpeg;base64,'));
 assert.equal(played.at(-1).playbackRate,1);
}
assert.equal(new Set(played.map(a=>a.url)).size,6);
assert(paused>=5);ids.voiceStop233.onclick();assert.equal(ctx.player203,null);
ids['voiceSample233-ryan'].onclick();ids.voiceBack233.onclick();assert.equal(ctx.player203,null);assert.equal(back,1);
assert.equal(state.voice203,'male');assert.equal(state.slow203,true);assert.equal(state.xp,395);assert.deepEqual(state.done,['1']);
console.log('Verified six independent audition clips, same sentence, normal-playback speed, stop & back, preserved current voice and learner progress.');
