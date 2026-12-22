// Presentation only: style the three existing root screens without replacing
// their controls, game handlers, search/filter logic or stored state.
function tabArt276(kind){
 const art=designNode275('div','tabArt276 tabArt-'+kind+'276');
 art.setAttribute('aria-hidden','true');
 for(let i=0;i<4;i++)art.append(designNode275('i','tabPart276 tabPart'+i+'276'));
 return art;
}
function decorateTabs276(){
 const a=currentArticle270(),kind=({games:'games',vocab206:'vocab',profile:'profile'})[view.key];
 if(!a||!kind||a.classList.contains('tabDecor276')||app.querySelector('.journey180'))return;
 a.classList.add('tabDecor276','tab-'+kind+'276');
 const h=a.querySelector(':scope > h2');
 if(h){
  const hero=designNode275('div','tabHero276');
  h.before(hero);hero.append(h,tabArt276(kind));
 }
 if(kind==='games'){
  // Existing controls remain direct children, with their original click handlers.
  const symbols=['↔','⇄','✎','🎧','🧩','▦'];
  for(const b of a.querySelectorAll(':scope > button')){
   b.classList.add('tile276');
   const call=b.getAttribute('onclick')||'',m=call.match(/start\(modes\[(\d+)\]\)/);
   const n=call.match(/begin13\((\d+)\)/);
   let icon=m?symbols[+m[1]]:n?['🔊','✍','🧩','🎙'][+n[1]]:b.id==='listeningGame266'?'🎧':b.id==='grammarGame267'?'✎':b.id==='gamesReview273'?'↻':'🎮';
   b.dataset.tileIcon276=icon;
   const title=b.textContent.trim();
   const clean=title.replace(/^(?:🎧|🔊|📝|✍️?|🧩|🎙️?|↻|🎮)\s*/u,'');
   // Only the visible emoji prefix is replaced by the illustrated tile icon.
   if(clean&&clean!==title){b.textContent=clean;if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',title)}
  }
 }else if(kind==='profile'){
  const progress=a.querySelector(':scope > progress');
  const metrics=[...a.querySelectorAll(':scope > p')];
  const xp=metrics.find(p=>p.textContent.trim().startsWith('⭐'));
  const streak=metrics.find(p=>p.textContent.trim().startsWith('🔥'));
  const done=metrics.find(p=>/^\d+\s*\/\s*\d+$/.test(p.textContent.trim()));
  const award=metrics.find(p=>/^(🏆|🔒)/.test(p.textContent.trim()));
  if(xp)xp.classList.add('metric276','xp276');
  if(streak)streak.classList.add('metric276','streak276');
  if(done){
   done.classList.add('metric276','done276');
   done.prepend(designNode275('small','metricLabel276',t('Lessons completed','Дарсҳои анҷомшуда','Пройденные уроки')));
  }
  if(progress)progress.classList.add('profileProgress276');
  if(award)award.classList.add('achievement276');
  // Keep the original buttons; put the statistics first in reading/tab order.
  const anchor=award||progress||done||streak||xp;
  if(anchor){
   const settings=a.querySelector('#openSettings229'),rewards=a.querySelector('#openRewards271');
   if(rewards)anchor.after(rewards);
   if(settings)anchor.after(settings);
  }
  for(const b of a.querySelectorAll(':scope > button'))b.classList.add('profileAction276');
 }else{
  const q=a.querySelector('#q206');
  if(q){const wrap=designNode275('div','vocabSearch276');q.before(wrap);wrap.append(q);q.setAttribute('aria-label',q.placeholder)}
 }
}
