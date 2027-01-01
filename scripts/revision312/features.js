const feed293='https://easy-english-ad-feed.flourishingbutton512.chatgpt.site/feed';
const keys293=['map','lessonComplete','games'];
let ads293=[],fetching293=false;
const audience312=()=>localStorage.getItem('eeAudience312')||'';
function validAd293(a){
 if(!a||!keys293.includes(a.placement)||typeof a.title!=='string'||!a.title.trim()||a.title.length>70||typeof a.description!=='string'||a.description.length>180)return false;
 const today=new Date(Date.now()+5*3600000).toISOString().slice(0,10);
 return /^\d{4}-\d{2}-\d{2}$/.test(a.starts)&&/^\d{4}-\d{2}-\d{2}$/.test(a.ends)&&a.starts<=today&&a.ends>=today;
}
async function refreshAds293(){
 if(audience312()!=='adult'||fetching293||document.hidden)return;
 fetching293=true;
 try{
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),5000);
  try{
   const r=await fetch(feed293,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:abort.signal});
   if(!r.ok)throw Error();
   const raw=await r.text();if(raw.length>1300000)throw Error();
   const data=JSON.parse(raw);if(data.schema!==2||!Array.isArray(data.campaigns))throw Error();
   ads293=data.campaigns.slice(0,3).filter(validAd293);
  }finally{clearTimeout(timeout)}
 }catch{ads293=[]}finally{fetching293=false;mountAds292()}
}
function audiencePrompt312(slot){
 if(slot.dataset.prompt312==='1')return;
 slot.dataset.prompt312='1';slot.hidden=false;slot.setAttribute('aria-hidden','false');
 const p=document.createElement('p');p.textContent=t('What is your date of birth? Only your age group is saved on this device.','Санаи таваллуди шумо чист? Танҳо гурӯҳи синнусолӣ дар ин дастгоҳ сабт мешавад.','Когда вы родились? На устройстве сохраняется только возрастная группа.');
 const input=document.createElement('input');input.type='date';input.max=new Date().toISOString().slice(0,10);input.setAttribute('aria-label',t('Date of birth','Санаи таваллуд','Дата рождения'));
 const button=(label,cb)=>{const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=cb;return b};
 const finish=value=>{localStorage.setItem('eeAudience312',value);delete slot.dataset.prompt312;slot.replaceChildren();mountAds292();refreshAds293()};
 slot.replaceChildren(p,input,button(t('Continue','Идома','Продолжить'),()=>{const d=new Date(input.value+'T00:00:00');const now=new Date();if(!input.value||!Number.isFinite(+d)||d>now)return;const cutoff=new Date(now.getFullYear()-18,now.getMonth(),now.getDate());finish(d<=cutoff?'adult':'minor')}),button(t('Skip','Гузаштан','Пропустить'),()=>finish('unknown')));
}
function renderAd293(slot,key){
 if(!audience312()&&key==='map'){audiencePrompt312(slot);return}
 const ad=audience312()==='adult'&&ads293.find(a=>a.placement===key&&validAd293(a));
 if(ad&&slot.dataset.rendered312===JSON.stringify(ad))return;
 slot.replaceChildren();delete slot.dataset.prompt312;delete slot.dataset.rendered312;
 slot.hidden=!ad;slot.setAttribute('aria-hidden',String(!ad));
 if(!ad)return;
 slot.dataset.rendered312=JSON.stringify(ad);
 const node=(tag,txt)=>{let e=document.createElement(tag);e.textContent=txt;slot.append(e);return e};
 node('small',t('Advertisement','Реклама','Реклама'));
 if(ad.format==='video'&&typeof ad.image==='string'&&ad.image.length<=400100&&/^data:video\/mp4;base64,[A-Za-z0-9+/=]+$/.test(ad.image)){
  const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='none';video.src=ad.image;slot.append(video)
 }else if(ad.format!=='playable'&&typeof ad.image==='string'&&ad.image.length<=400100&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(ad.image)){
  const img=document.createElement('img');img.alt='';img.src=ad.image;slot.append(img)
 }
 node('strong',ad.title);node('span',ad.description);
 if(ad.format==='playable'&&typeof ad.question==='string'&&ad.question.length<=120&&Array.isArray(ad.choices)&&ad.choices.length===3&&ad.choices.every(x=>typeof x==='string'&&x.length<=60)&&[0,1,2].includes(ad.answer)){
  node('p',ad.question);
  const feedback=node('span','');
  ad.choices.forEach((choice,i)=>{const b=node('button',choice);b.type='button';b.onclick=()=>{feedback.textContent=i===ad.answer?t('Correct!','Дуруст!','Верно!'):t('Try again','Боз кӯшиш кунед','Попробуйте ещё раз')}})
 }
 try{const u=new URL(ad.link);if(u.protocol==='https:'&&!u.username&&!u.password&&(!window.AndroidVoice||typeof window.AndroidVoice.openSponsor312==='function')){
  const labels={visit:t('Visit website','Ба сомона гузаред','Посетить сайт'),install:t('Install app','Насби барнома','Установить приложение'),learn:t('Learn more','Маълумоти бештар','Подробнее')};
  const b=node('button',labels[ad.cta]||labels.learn);b.type='button';
  b.onclick=()=>{if(audience312()==='adult'&&confirm(t('Open the sponsor website?','Сомонаи сарпарастро кушоед?','Открыть сайт спонсора?'))){if(window.AndroidVoice)AndroidVoice.openSponsor312(u.href);else window.open(u.href,'_blank','noopener,noreferrer')}}
 }}catch{}
}
