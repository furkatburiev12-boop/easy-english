const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
let nodes=[],lastScreen='',scroll=0,stops=0;
function node(tag,id='',textContent='',onclick=''){
 return {tag,id,textContent,onclick,children:[],classes:[],classList:{add(c){this.owner.classes.push(c)}},style:{setProperty(){}},setAttribute(){},getAttribute(k){return k==='onclick'?onclick:null},append(e){this.children.push(e)}};
}
function create(...args){const e=node(...args);e.classList.owner=e;return e}
const ctx={s:{hearts:5,lang:1},app:{
 querySelector(s){return s==='article'?nodes.find(n=>n.tag==='article'):null},
 querySelectorAll(){return nodes.filter(n=>n.tag==='button'&&n.getAttribute('onclick'))},
 contains(n){return nodes.includes(n)},prepend(n){nodes.unshift(n)}
},window:{get scrollY(){return scroll},scrollTo(x,y){scroll=y}},document:{getElementById(id){return nodes.find(n=>n.id===id)},querySelector(){return{offsetHeight:72}},createElement:create},
 t(...a){return a[ctx.s.lang]},stopVoiceSample233(){stops++},
 show(h){nodes=[create('article'),create('button','old','Бозгашт','home()'),create('button','answer','Бозгашт','answer()')];lastScreen=h;scroll=0}
};
for(const key of 'home games profile vocab206 lesson start topicGame180 begin13 match exam10 menu14 begin14 history14 dictionary review recover81 settings229 speechSettings228 voiceCompare233 backup171 tasks177 rewards177 rank177 draw13'.split(' '))ctx[key]=()=>ctx.show(key);
ctx.lesson=(i,j)=>j===2?ctx.start():ctx.show('lesson '+j);
ctx.review=()=>ctx.start();
ctx.begin13=()=>ctx.draw13();
vm.createContext(ctx);vm.runInContext(fs.readFileSync(__dirname+'/navigation.js','utf8'),ctx);
const bar=()=>nodes.find(n=>n.id==='navigation259'),back=()=>bar().children[0].onclick();
ctx.home();assert(!bar());scroll=730;
for(let j=0;j<5;j++){ctx.lesson(0,j);assert(bar());assert(nodes.find(n=>n.id==='old').classes.includes('legacyBack259'));assert(!nodes.find(n=>n.id==='answer').classes.length);back();assert.equal(lastScreen,'home');assert.equal(scroll,730)}
ctx.games();ctx.begin13(3);ctx.speechSettings228(true);back();assert.equal(lastScreen,'draw13');back();assert.equal(lastScreen,'games');assert(!bar());
ctx.profile();ctx.settings229();ctx.voiceCompare233();back();assert.equal(lastScreen,'settings229');back();assert.equal(lastScreen,'profile');assert(!bar());
ctx.menu14();ctx.begin14();ctx.menu14();assert.equal(lastScreen,'menu14');back();assert.equal(lastScreen,'profile');
ctx.review();back();assert.equal(lastScreen,'profile');
ctx.home();ctx.s.hearts=2;for(const key of ['topicGame180','exam10','dictionary','tasks177','rewards177','rank177','recover81','history14','backup171','match']){ctx[key]();assert(bar(),key);back();assert.equal(lastScreen,'home');assert(!bar())}
assert(stops>0);console.log('Navigation unit tests passed, including retained parent/scroll and hidden legacy-only controls.');
