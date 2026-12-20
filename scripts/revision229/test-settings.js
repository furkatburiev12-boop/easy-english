
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'settings.js'),'utf8');
const calls=[],s={lang:1,theme:'dark',sound:true,vibration:false,voice203:'male',slow203:true,xp:395,done:['1'],saved:['book'],mistakes:['pen'],speechMode228:'offline',hearts:1};
let ids={},article,shown='';
const element=(tag)=>({tag,children:[],dataset:{},style:{},textContent:'',value:'',set id(v){this._id=v;ids[v]=this},get id(){return this._id},setAttribute(){},append(...args){this.children.push(...args)},insertBefore(a,b){let i=this.children.indexOf(b);if(i<0)i=this.children.length;this.children.splice(i,0,a)},querySelector(sel){return this.children.find(c=>c.selector===sel)||null},click(){if(!this.disabled&&this.onclick)this.onclick()},change(v){if(this.type==='checkbox')this.checked=v;else this.value=v;this.onchange?.()}});
const profileBase=()=>{
 ids={};article=element('article');const title=element('h2');title.textContent='Profile';article.append(title);
 for(const task of ['dictionary','review','menu14']){const b=element('button');b.selector='button[onclick="'+task+'()"]';b.textContent=task;article.append(b)}
};
const originalLanguage=element('select');
const ctx={
 console,s,window:{AndroidVoice:{checkAppUpdates225:(manual,lang)=>calls.push(['update',manual,lang]),checkUpdates:()=>calls.push(['lesson-update']),resetLessons:()=>calls.push(['restore'])}},
 document:{createElement:element,getElementById(id){return id==='language'?originalLanguage:ids[id]||null}},
 app:{querySelector(){return article}},profile:profileBase,t:(en,tj,ru)=>[en,tj,ru][s.lang],
 show:html=>{shown=html;ids={};for(const m of html.matchAll(/id="([^"]+)"/g)){const n=element('div');n.id=m[1]}},
 nav206:i=>calls.push(['nav',i]),save:()=>calls.push(['save',JSON.stringify(s)]),applyTheme:()=>calls.push(['theme',s.theme]),speak:word=>calls.push(['speak',word]),speechMode228:()=>s.speechMode228,
 speechSettings228:a=>calls.push(['speech',a]),backup171:()=>calls.push(['backup'])};
vm.createContext(ctx);vm.runInContext(source,ctx);
ctx.profile();assert.equal(article.children.filter(n=>n.id==='openSettings229').length,1);assert.equal(article.children.filter(n=>n.tag==='button').length,4,'Profile settings link plus three learning tasks only');assert(article.children.some(n=>n.textContent==='Машқҳои омӯзишӣ'));assert.equal(article.children[1].id,'openSettings229');article.children[1].click();assert.match(shown,/Танзимот/);assert.match(shown,/22.9/);
assert.equal(ids.settingsLanguage229.value,'1');assert.equal(ids.settingsTheme229.value,'dark');assert(ids.settingsSound229.checked);assert(!ids.settingsVibration229.checked);assert.equal(ids.settingsVoice229.value,'male');assert.equal(ids.settingsSpeed229.value,'slow');
ids.settingsTheme229.change('light');assert.equal(s.theme,'light');assert(calls.some(c=>c[0]==='theme'&&c[1]==='light'));
ids.settingsSound229.change(false);assert.equal(s.sound,false);ids.settingsVibration229.change(true);assert(s.vibration);
ids.settingsVoice229.change('female');assert.equal(s.voice203,'female');ids.settingsSpeed229.change('normal');assert.equal(s.slow203,false);ids.settingsPreview229.click();assert(calls.some(c=>c[0]==='speak'&&c[1]==='hello'));
ids.settingsSpeaking229.click();assert.deepEqual(calls.at(-1),['speech',false]);ids.settingsBackup229.click();assert.deepEqual(calls.at(-1),['backup']);ids.settingsUpdate229.click();assert.deepEqual(calls.at(-1),['update',true,'tg']);ids.settingsRestore229.click();assert.deepEqual(calls.at(-1),['restore']);
ids.settingsLanguage229.change('2');assert.equal(s.lang,2);assert.equal(originalLanguage.value,'2');assert.match(shown,/Настройки/);ids.settingsUpdate229.click();assert.deepEqual(calls.at(-1),['update',true,'ru']);
ids.settingsLanguage229.change('0');assert.equal(s.lang,0);assert.match(shown,/Settings/);assert.equal(ids.settingsVoice229.value,'female');assert.equal(ids.settingsSpeed229.value,'normal');assert(!ids.settingsSound229.checked);assert(ids.settingsVibration229.checked);
ids.settingsBack229.click();assert(article.children.some(n=>n.id==='openSettings229'));
assert.equal(s.xp,395);assert.deepEqual(s.done,['1']);assert.deepEqual(s.saved,['book']);assert.deepEqual(s.mistakes,['pen']);assert.equal(s.hearts,1);
delete ctx.window.AndroidVoice.checkAppUpdates225;ctx.settings229();ids.settingsUpdate229.click();assert.deepEqual(calls.at(-1),['lesson-update']);delete ctx.window.AndroidVoice;ctx.settings229();assert(!ids.settingsUpdate229);assert(!ids.settingsRestore229);
console.log('Central Settings tests passed: Profile learning tasks preserved, all preferences read and saved, language refresh, voice preview, speaking and backup routes, verified native updater and restore callbacks, unchanged XP and learning progress.');
