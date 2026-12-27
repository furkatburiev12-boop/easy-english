const feed293='https://easy-english-ad-feed.flourishingbutton512.chatgpt.site/feed';
const keys293=['map','lessonComplete','games'];
let ads293=[],fetching293=false;
function validAd293(a){
 if(!a||!keys293.includes(a.placement)||typeof a.title!=='string'||!a.title.trim()||a.title.length>70||typeof a.description!=='string'||a.description.length>180)return false;
 const today=new Date(Date.now()+5*3600000).toISOString().slice(0,10);
 return /^\d{4}-\d{2}-\d{2}$/.test(a.starts)&&/^\d{4}-\d{2}-\d{2}$/.test(a.ends)&&a.starts<=today&&a.ends>=today;
}
async function refreshAds293(){
 if(fetching293||document.hidden)return;
 fetching293=true;
 try{
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),5000);
  try{
   const r=await fetch(feed293,{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:abort.signal});
   if(!r.ok)throw Error();
   const raw=await r.text();if(raw.length>1300000)throw Error();
   const data=JSON.parse(raw);if(data.schema!==1||!Array.isArray(data.ads))throw Error();
   ads293=data.ads.slice(0,3).filter(validAd293);
  }finally{clearTimeout(timeout)}
 }catch{ads293=[]}finally{fetching293=false;mountAds292()}
}
function renderAd293(slot,key){
 const ad=ads293.find(a=>a.placement===key&&validAd293(a));
 slot.replaceChildren();
 slot.hidden=!ad;slot.setAttribute('aria-hidden',String(!ad));
 if(!ad)return;
 const node=(tag,txt)=>{let e=document.createElement(tag);e.textContent=txt;slot.append(e);return e};
 node('small',t('Advertisement','Реклама','Реклама'));
 if(typeof ad.image==='string'&&ad.image.length<=400100&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(ad.image)){
  const img=document.createElement('img');img.alt='';img.src=ad.image;slot.append(img)
 }
 node('strong',ad.title);node('span',ad.description);
 try{const u=new URL(ad.link);if(u.protocol==='https:'&&!u.username&&!u.password){
  const b=node('button',t('Learn more','Маълумоти бештар','Подробнее'));b.type='button';
  b.onclick=()=>{if(confirm(t('Open the sponsor website? If you are a child, ask a parent first.','Сомонаи сарпарастро кушоед? Агар кӯдак бошед, аввал аз волидон пурсед.','Открыть сайт спонсора? Детям необходимо сначала спросить родителей.')))window.open(u.href,'_blank','noopener,noreferrer')}
 }}catch{}
}
function mountAds292(){
 const mount=(parent,key,before=null)=>{
  if(!parent)return;
  let slot=app.querySelector('[data-ad-placement="'+key+'"]');
  if(!slot){slot=document.createElement('div');slot.className='adSlot292';slot.dataset.adPlacement=key;parent.insertBefore(slot,before)}
  renderAd293(slot,key);
 };
 const map=app.querySelector('.journey180');
 if(map)mount(map.parentElement,'map',map);
 const a=currentArticle270();if(!a||map)return;
 if(view.key==='games'&&a.classList.contains('tab-games276'))mount(a,'games');
 if(a.id==='completed270'||a.querySelector('#grammarResult267,#readResult253,#listenResult266')){
  const next=a.querySelector('#continue270');mount(a,'lessonComplete',next?.parentElement===a?next:null)
 }
 if(a.id==='shopPage271'||a.id==='rewardHub271')mount(a,'rewarded');
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshAds293()});
window.addEventListener('online',refreshAds293);
window.addEventListener('offline',()=>{ads293=[];mountAds292()});
setTimeout(refreshAds293,5300);
setInterval(refreshAds293,60000);
