from pathlib import Path
import hashlib,json,sys
base,out=map(Path,sys.argv[1:3])
m=json.loads((base/'lessons.json').read_text());raw=(base/'lessons.html').read_bytes()
assert m['revision']==320 and hashlib.sha256(raw).hexdigest()==m['sha256']
s=raw.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
# Keep all normal task targets intact. Video is a distinct and explicit opt-in before navigation.
# Existing photo and playable campaign behavior remains unchanged.
replace("const ad=ads293.find(x=>x.placement===key&&validAd293(x));if(!ad)return;\n // A visible", "const ad=ads293.find(x=>x.placement===key&&validAd293(x));if(!ad||playableVideo314(ad))return;\n // A visible")
a=s.index(" if(playableVideo314(ad)){",s.index("function markEntry318"))
b=s.index(" const skip=document.createElement('button');",a)
s=s[:a]+" renderAd293(slot,key);\n"+s[b:]
replace("if(slot.classList.contains('adEntry320')){skip.textContent='×';skip.setAttribute('aria-label',t('Skip advertisement','Гузаронидани реклама','Пропустить рекламу'))}","")
replace("const dispose=()=>{if(closed)return;closed=true;abort.abort();", "const dispose=(event)=>{if(closed)return;closed=true;abort.abort();")
replace("if(onClose318)onClose318()};","if(onClose318&&event?.type!=='pagehide')onClose318()};")
replace(" })()\n}\n\nfunction renderAd293", " })();return true\n}\n\nfunction renderAd293")
replace("function mountAds292(){", """// Advertising actions are separate buttons, never overrides of the usual task buttons.
function startAd322(original,key,action){
 if(!original.isConnected||original.disabled||document.getElementById('adVideo314'))return;
 const ad=audience312()==='adult'&&ads293.find(x=>x.placement===key&&validAd293(x)&&playableVideo314(x));
 const start=()=>{if(original.isConnected&&!original.disabled)original.click()};
 if(!ad){start();return}
 if(!playVideo314(ad,start))start();
}
function syncVideoStarts322(map,article){
 const find=key=>audience312()==='adult'&&ads293.find(x=>x.placement===key&&validAd293(x)&&playableVideo314(x));
 const create=(original,key,isMap)=>{
  const action=document.createElement('button');action.type='button';action.className='adStart322';
  action.dataset.adStart322=key;
  action.textContent=t('▶ Ad + start','▶ Реклама + оғоз','▶ Реклама + старт');
  action.setAttribute('aria-label',t('Watch advertisement and start: ','Тамошои реклама ва оғоз: ','Смотреть рекламу и начать: ')+(original.getAttribute('aria-label')||original.textContent.trim()));
  action.onclick=()=>startAd322(original,key,action);
  if(isMap){original.parentElement.append(action)}
  else{const group=document.createElement('div');group.className='adTile322';original.before(group);group.append(original,action)}
 };
 if(map){
  for(const original of map.querySelectorAll('.stop180 > button.platform180')){
   const call=original.getAttribute('onclick')||'';
   const key=/^lesson\\(\\d+,4\\)$/.test(call)?'readingComplete':/^lesson\\(\\d+,2\\)$/.test(call)?'exerciseComplete':/^topicGame180\\(\\d+\\)$/.test(call)?'wordGame':'';
   if(!key)continue;
   const prior=original.parentElement.querySelector(':scope > .adStart322');
   if(!find(key)){prior?.remove();continue}
   if(!prior&&!original.disabled)create(original,key,true);
  }
 }
 if(!map&&view.key==='games'&&article?.classList.contains('tab-games276')){
  for(const original of article.querySelectorAll(':scope > button.tile276,:scope > .adTile322 > button.tile276')){
   const call=original.getAttribute('onclick')||'';
   const key=/^start\\(modes\\[\\d+\\]\\)$/.test(call)?'wordGame':/^begin13\\(\\d+\\)$/.test(call)?'exerciseComplete':'';
   if(!key)continue;
   const group=original.parentElement.classList.contains('adTile322')?original.parentElement:null;
   if(!find(key)){if(group)group.replaceWith(original);continue}
   if(!group&&!original.disabled)create(original,key,false)
  }
 }
}
function mountAds292(){""")
replace("const a=currentArticle270();if(!a||map)return;\n if(view.key==='games'", "const a=currentArticle270();syncVideoStarts322(map,a);if(!a||map)return;\n if(view.key==='games'")
replace("<style>\n.adEntry318.adEntry320{", """<style>
.journey180 .stop180 > button.adStart322{position:absolute!important;top:calc(100% + 5px);left:50%;transform:translateX(-50%);width:max-content!important;max-width:100%;min-width:0;height:auto;min-height:44px;z-index:5;margin:0!important;padding:6px 9px!important;border:1px solid #e9d4a3!important;border-radius:12px!important;background:#513287!important;color:white!important;box-shadow:0 3px 0 #38245a!important;font-size:clamp(10px,2.9vw,13px)!important;line-height:1.15;font-weight:750;white-space:normal}
.adTile322{display:flex;flex-direction:column;gap:5px;min-width:0}
.adTile322>.tile276{flex:1}
main article.tab-games276 .adTile322>button.adStart322{min-height:44px;width:100%;margin:0!important;padding:6px 8px!important;border:1px solid #e0d3f4!important;border-radius:10px!important;background:#f0e7fd!important;color:#4d337c!important;box-shadow:none!important;font-size:12px;font-weight:750}
</style><style>
.adEntry318.adEntry320{""")
assert s.count('Easy English 32.0')==3
s=s.replace('Easy English 32.0','Easy English 32.2')
b=s.encode();out.mkdir(exist_ok=True,parents=True);(out/'lessons.html').write_bytes(b);m.update(revision=322,sha256=hashlib.sha256(b).hexdigest());(out/'lessons.json').write_text(json.dumps(m,separators=(',',':')))
