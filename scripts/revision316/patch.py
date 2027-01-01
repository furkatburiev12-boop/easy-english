from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==314 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
replace("const keys293=['map','lessonComplete','games'];","const keys293=['map','lessonComplete','games','wordGame','readingComplete','exerciseComplete'];")
replace("const r=await fetch(feed293,{","const endpoint316=(!window.AndroidVoice||typeof window.AndroidVoice.adPlacements316==='function')?feed293+'-316':feed293;\n   const r=await fetch(endpoint316,{")
replace("if(raw.length>1300000)","if(raw.length>2600000)")
replace("data.campaigns.slice(0,3)","data.campaigns.slice(0,6)")
# Mark actual final screens, not translated strings or interim states.
replace("return show('<article><h2>🏆 '+score+'/'+pool.length+'</h2><button onclick=\"games()\">Games</button></article>')","return show('<article'+(pos>=pool.length&&!reviewing?' data-ad-complete316=\"'+(unit>=0?'exerciseComplete':'wordGame')+'\"':'')+'><h2>🏆 '+score+'/'+pool.length+'</h2><button onclick=\"games()\">Games</button></article>')")
replace("count++;document.getElementById('feedback').textContent=count===4?","count++;if(count===4){document.getElementById('left').closest('article').dataset.adComplete316='wordGame';queueMicrotask(mountAds292)}document.getElementById('feedback').textContent=count===4?")
replace("if(pos>=pool.length){show('<article><h2>'+t('Game finished'","if(pos>=pool.length){show('<article data-ad-complete316=\"wordGame\"><h2>'+t('Game finished'")
replace("if(e.pos>=e.items.length){fx('win');return show('<article><h2>🏆 '","if(e.pos>=e.items.length){fx('win');return show('<article data-ad-complete316=\"exerciseComplete\"><h2>🏆 '")
replace("if(round.pos>=questions.length){make271('h3','🏆 '","if(round.pos>=questions.length){a.dataset.adComplete316='wordGame';make271('h3','🏆 '")
replace("const set=(id,v)=>{document.getElementById(id).textContent=v};\n set('completedTitle270'","if(j===2)document.getElementById('completed270').dataset.adComplete316='exerciseComplete';\n const set=(id,v)=>{document.getElementById(id).textContent=v};\n set('completedTitle270'")
a=s.index(" if(a.id==='completed270'||a.querySelector('#grammarResult267,#readResult253,#listenResult266')){",s.index('function mountAds292'))
b=s.index(" if(a.id==='shopPage271'",a)
s=s[:a]+""" const generic=a.id==='completed270'||!!a.querySelector('#grammarResult267,#readResult253,#listenResult266');
 const specific=a.querySelector('#readResult253')?'readingComplete':a.querySelector('#grammarResult267,#listenResult266')?'exerciseComplete':a.dataset.adComplete316;
 // One slot per result. A matching specific campaign wins; otherwise keep the general lesson-completion slot.
 const selected=specific&&ads293.some(x=>x.placement===specific&&validAd293(x))?specific:generic?'lessonComplete':specific;
 for(const el of a.querySelectorAll('[data-ad-placement="lessonComplete"],[data-ad-placement="wordGame"],[data-ad-placement="readingComplete"],[data-ad-placement="exerciseComplete"]'))if(el.dataset.adPlacement!==selected)el.remove();
 if(selected&&keys293.includes(selected)){
  const next=a.querySelector('#continue270,#readFinish253,#grammarFinish267,#listenMenuReturn266,#bonusDone310');
  mount(a,selected,next?.parentElement===a?next:null);
 }
"""+s[b:]
assert s.count('Easy English 31.4')==3
s=s.replace('Easy English 31.4','Easy English 31.6')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=316,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
