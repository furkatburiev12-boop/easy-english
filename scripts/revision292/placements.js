// Dormant slots for a future provider. No SDK, requests, tracking, media,
// external links or coins/hearts awarded by this revision.
// A later signed lessons update can carry an approved configuration.
// A provider integration must verify rewarded completions and enforce
// age-appropriate advertising and privacy controls before activation.
const adConfig292=Object.freeze({
 schema:1,
 enabled:false,
 placements:Object.freeze({map:false,lessonComplete:false,games:false,rewarded:false})
});
function mountAds292(){
 const mount=(parent,key,before=null)=>{
  if(!parent||app.querySelector('[data-ad-placement="'+key+'"]'))return;
  const slot=document.createElement('div');
  slot.className='adSlot292';slot.dataset.adPlacement=key;
  slot.hidden=true;slot.setAttribute('aria-hidden','true');
  parent.insertBefore(slot,before);
 };
 const map=app.querySelector('.journey180');
 if(map)mount(map.parentElement,'map',map);
 const a=currentArticle270();
 if(!a||map)return;
 if(view.key==='games'&&a.classList.contains('tab-games276'))mount(a,'games');
 if(a.id==='completed270'||a.querySelector('#grammarResult267,#readResult253,#listenResult266')){
  const next=a.querySelector('#continue270');
  mount(a,'lessonComplete',next?.parentElement===a?next:null);
 }
 if(a.id==='shopPage271'||a.id==='rewardHub271')mount(a,'rewarded');
}
