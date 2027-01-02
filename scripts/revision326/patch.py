from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==324 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
# Only genuine results, never question or task entry. Keep early-quit / no-heart screens ad-free.
replace("return show('<article><h2>🏆 '+score+'/'+pool.length+'</h2><button onclick=\"games()\">Games</button></article>')","return show('<article'+(pos>=pool.length&&!reviewing?' data-ad-complete326=\"'+(unit>=0?'exerciseComplete':'wordGame')+'\"':'')+'><h2>🏆 '+score+'/'+pool.length+'</h2><button id=\"resultContinue326\" onclick=\"games()\">Games</button></article>')")
replace("count++;document.getElementById('feedback').textContent=count===4?","""count++;if(count===4){const a=document.getElementById('left').closest('article');a.dataset.adComplete326='wordGame';const b=document.createElement('button');b.type='button';b.id='resultContinue326';b.textContent=t('Continue','Идома','Продолжить');b.onclick=()=>games();a.append(b);queueMicrotask(mountAds292)}document.getElementById('feedback').textContent=count===4?""")
replace("if(pos>=pool.length){show('<article><h2>'+t('Game finished'","if(pos>=pool.length){show('<article data-ad-complete326=\"wordGame\"><h2>'+t('Game finished'")
replace("+'</p><button onclick=\"home()\">OK</button></article>');return}let w=pool[pos];","+'</p><button id=\"resultContinue326\" onclick=\"home()\">OK</button></article>');return}let w=pool[pos];")
replace("if(e.pos>=e.items.length){fx('win');return show('<article><h2>🏆 '+e.score+'/'+e.items.length+'</h2><button onclick=\"games()\">'+t('Back','Бозгашт','Назад')","if(e.pos>=e.items.length){fx('win');return show('<article data-ad-complete326=\"exerciseComplete\"><h2>🏆 '+e.score+'/'+e.items.length+'</h2><button id=\"resultContinue326\" onclick=\"games()\">'+t('Continue','Идома','Продолжить')")
replace("if(round.pos>=questions.length){make271('h3','🏆 '","if(round.pos>=questions.length){a.dataset.adComplete326='wordGame';make271('h3','🏆 '")
replace("const set=(id,v)=>{document.getElementById(id).textContent=v};\n set('completedTitle270'","if(j===2)document.getElementById('completed270').dataset.adComplete326='exerciseComplete';\n const set=(id,v)=>{document.getElementById(id).textContent=v};\n set('completedTitle270'")
# Remove entry-time presentation and opt-in map / game-menu actions.
replace("if(view===v){finishMotion272(motion);if(entry318)markEntry318(v)}","if(view===v){finishMotion272(motion)}")
replace("    const entry318=!restore&&view!==v;\n","")
a=s.index('function markEntry318(v){')
b=s.index('function mountAds292(){',a)
s=s[:a]+"""// Video interstitials are deferred until the learner has seen the result and continues.
const completionBound326=new WeakSet();
function bindVideoContinue326(button){
 if(!button||completionBound326.has(button))return;
 completionBound326.add(button);
 button.addEventListener('click',e=>{
  const key=button.dataset.videoComplete326;
  const ad=key&&audience312()==='adult'&&ads293.find(x=>x.placement===key&&validAd293(x)&&playableVideo314(x));
  const original=button.onclick;
  if(!ad||button.disabled||document.hidden||document.getElementById('adVideo314')||typeof original!=='function')return;
  // Commit the real result and navigate first. The ad can never withhold XP or other progress.
  e.preventDefault();e.stopImmediatePropagation();
  const previous=view;
  delete button.dataset.videoComplete326;
  original.call(button,e);
  if(!button.isConnected||view!==previous)playVideo314(ad,()=>{});
 },true);
}
"""+s[b:]
replace("const a=currentArticle270();syncVideoStarts322(map,a);if(!a||map)return;","const a=currentArticle270();if(!a||map)return;")
a=s.index(" const generic=a.id==='completed270'||",s.index('function mountAds292'))
b=s.index(" if(a.id==='shopPage271'",a)
s=s[:a]+""" const generic=a.id==='completed270'||!!a.querySelector('#grammarResult267,#readResult253,#listenResult266');
 const specific=a.querySelector('#readResult253')?'readingComplete':a.querySelector('#grammarResult267,#listenResult266')?'exerciseComplete':a.dataset.adComplete326;
 const specialty=specific&&audience312()==='adult'&&ads293.find(x=>x.placement===specific&&validAd293(x));
 const selected=specialty?specific:generic?'lessonComplete':null;
 const next=a.querySelector('#continue270,#readFinish253,#grammarFinish267,#listenMenuReturn266,#bonusDone310,#resultContinue326');
 for(const el of a.querySelectorAll('[data-ad-placement="lessonComplete"],[data-ad-placement="wordGame"],[data-ad-placement="readingComplete"],[data-ad-placement="exerciseComplete"]'))if(el.dataset.adPlacement!==selected)el.remove();
 if(next)delete next.dataset.videoComplete326;
 if(specialty&&playableVideo314(specialty)&&next&&next.parentElement===a){
  let notice=a.querySelector('[data-ad-placement="'+specific+'"]');
  if(!notice){notice=document.createElement('div');notice.dataset.adPlacement=specific;next.before(notice)}
  notice.className='adCompletion326';notice.hidden=false;notice.removeAttribute('aria-hidden');delete notice.dataset.rendered312;
  notice.textContent=t('Advertisement may play after continuing. You can skip at any time.','Пас аз идома мумкин аст реклама намоиш дода шавад. Ҳар вақт метавонед онро гузаронед.','После продолжения может показаться реклама. Её можно пропустить в любой момент.');
  next.dataset.videoComplete326=specific;bindVideoContinue326(next);
 }else if(selected){
  const prior=a.querySelector('[data-ad-placement="'+selected+'"]');if(prior?.classList.contains('adCompletion326'))prior.remove();
  mount(a,selected,next?.parentElement===a?next:null);
 }
"""+s[b:]
replace("<style>\n\n.adTile322{","<style>.adCompletion326{color:#756783;font-size:12px;line-height:1.4;text-align:center;margin:12px 0 6px;padding:0 4px}</style><style>\n\n.adTile322{")
assert s.count('Easy English 32.4')==3
s=s.replace('Easy English 32.4','Easy English 32.6')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=326,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
