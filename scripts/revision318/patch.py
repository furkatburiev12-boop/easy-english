from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==316 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
# Task placements keep the same feed keys, so existing campaigns do not need republishing.
# Remove completion-only markers from revision 316.
replace("return show('<article'+(pos>=pool.length&&!reviewing?' data-ad-complete316=\"'+(unit>=0?'exerciseComplete':'wordGame')+'\"':'')+'><h2>🏆 '+score+'/'+pool.length+'</h2><button onclick=\"games()\">Games</button></article>')","return show('<article><h2>🏆 '+score+'/'+pool.length+'</h2><button onclick=\"games()\">Games</button></article>')")
replace("count++;if(count===4){document.getElementById('left').closest('article').dataset.adComplete316='wordGame';queueMicrotask(mountAds292)}document.getElementById('feedback').textContent=count===4?","count++;document.getElementById('feedback').textContent=count===4?")
replace("if(pos>=pool.length){show('<article data-ad-complete316=\"wordGame\"><h2>","if(pos>=pool.length){show('<article><h2>")
replace("if(e.pos>=e.items.length){fx('win');return show('<article data-ad-complete316=\"exerciseComplete\"><h2>","if(e.pos>=e.items.length){fx('win');return show('<article><h2>")
replace("if(round.pos>=questions.length){a.dataset.adComplete316='wordGame';make271","if(round.pos>=questions.length){make271")
replace(" if(j===2)document.getElementById('completed270').dataset.adComplete316='exerciseComplete';\n","")
# Mark a real entry once, before the first question is answered. No delayed ad on re-render, return, result, or later question.
replace("const motion=navigationMotion272(v,restore);\n    view=v;","const motion=navigationMotion272(v,restore);\n    const entry318=!restore&&view!==v;\n    view=v;")
replace("if(view===v)finishMotion272(motion);","if(view===v){finishMotion272(motion);if(entry318)markEntry318(v)}")
# Retain existing video player, with an explicit, immediately available skip and an X after completion only for entry ads.
replace("function playVideo314(ad){","function playVideo314(ad,onClose318=null){")
replace("close.textContent=t('Close ×','Пӯшидан ×','Закрыть ×');","close.textContent=onClose318?t('Skip ×','Гузаронидан ×','Пропустить ×'):t('Close ×','Пӯшидан ×','Закрыть ×');")
replace("overlay.remove();window.removeEventListener('pagehide',dispose)};","overlay.remove();window.removeEventListener('pagehide',dispose);if(onClose318)onClose318()};")
replace("const dispose=()=>{if(closed)return;","video.addEventListener('ended',()=>{close.textContent=t('Close ×','Пӯшидан ×','Закрыть ×');status.textContent=t('Video finished. Close to continue.','Видео анҷом ёфт. Барои идома пӯшед.','Видео закончено. Закройте, чтобы продолжить.')});\n const dispose=()=>{if(closed)return;")
# In the original mount, restore the independent general completion placement.
a=s.index(" const generic=a.id==='completed270'||",s.index('function mountAds292'))
b=s.index(" if(a.id==='shopPage271'",a)
s=s[:a]+""" const generic=a.id==='completed270'||!!a.querySelector('#grammarResult267,#readResult253,#listenResult266');
 if(generic){
  const next=a.querySelector('#continue270,#readFinish253,#grammarFinish267,#listenMenuReturn266');
  mount(a,'lessonComplete',next?.parentElement===a?next:null);
 }
 // Entry slots are only created synchronously by markEntry318 at an actual navigation.
 // A feed refresh may remove a stale campaign, but never add one late into an active task.
 const entry=a.querySelector('[data-ad-entry318]');
 if(entry&&!ads293.some(x=>x.placement===entry.dataset.adPlacement&&validAd293(x)))entry.remove();
"""+s[b:]
# Insert before mountAds292 in the navigation closure.
replace("function mountAds292(){", """function markEntry318(v){
 if(audience312()!=='adult'||document.hidden)return;
 const a=currentArticle270();if(!a||app.querySelector('.journey180'))return;
 const arg=v.args275||[];let key='';
 if(v.key==='lesson'&&arg[1]===4&&a.querySelector('#readStart253'))key='readingComplete';
 else if(v.key==='lesson'&&arg[1]===2&&a.querySelector('#choices,#left'))key='exerciseComplete';
 else if(v.key==='start'&&!['review','recover'].includes(arg[0])&&a.querySelector('#choices,#left'))key=Number(arg[1]??-1)>=0?'exerciseComplete':'wordGame';
 else if(v.key==='topicGame'&&a.querySelector('#choices180')||v.key==='match'&&a.querySelector('#left')||v.key==='bonusRound310'&&a.querySelector('#bonusPrompt310'))key='wordGame';
 else if(v.key==='begin13'&&a.querySelector('#exControls')||v.key==='grammarRound267'&&a.id==='grammarQuiz267'||v.key==='listeningRound266'&&a.id==='listening266')key='exerciseComplete';
 if(!key)return;
 const ad=ads293.find(x=>x.placement===key&&validAd293(x));if(!ad)return;
 // A visible, non-blocking sponsor card is displayed before the first interaction.
 // Full-screen playback only begins with an explicit tap. Dismissal never changes progress.
 const slot=document.createElement('div');slot.className='adSlot292 adEntry318';slot.dataset.adPlacement=key;slot.dataset.adEntry318='1';
 const dismiss=()=>{slot.remove();a.removeEventListener('click',interact,true)};
 const interact=e=>{if(!slot.contains(e.target)&&e.target.closest('button,input,select,textarea,a'))dismiss()};
 const heading=a.querySelector(':scope > h2');if(heading)heading.after(slot);else a.prepend(slot);
 renderAd293(slot,key);
 const play=slot.querySelector('.adPlay314');if(play)play.onclick=()=>playVideo314(ad,dismiss);
 const skip=document.createElement('button');skip.type='button';skip.className='adSkip318';skip.textContent=t('Skip advertisement ×','Гузаронидани реклама ×','Пропустить рекламу ×');skip.onclick=dismiss;slot.append(skip);
 a.addEventListener('click',interact,true);
}
function mountAds292(){""")
# Keep the entry controls visible without obstructing lesson navigation.
replace("<style>.adVideo314{","<style>.adEntry318{margin:10px 0 18px}.adEntry318 .adSkip318{display:block;width:100%;min-height:44px;margin:8px 0 0;background:#fff;color:#533692;border:1px solid #d8cbe9;border-radius:12px;font-weight:700}.adVideoClose314{min-width:100px}</style><style>.adVideo314{")
assert s.count('Easy English 31.6')==3
s=s.replace('Easy English 31.6','Easy English 31.8')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=318,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
