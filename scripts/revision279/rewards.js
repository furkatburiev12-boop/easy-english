// All rewards, XP, claims and completion decisions remain in the existing code.
// These lightweight illustrations are presentation only.
function awardArt279(kind,glyph=''){
 const a=designNode275('i','awardArt279 art279-'+kind);
 a.setAttribute('aria-hidden','true');
 const paint=designNode275('i','awardPaint279');
 for(let j=0;j<5;j++)paint.append(designNode275('i','awardPiece279 ap'+j+'279'));
 if(glyph)paint.append(designNode275('b','awardGlyph279',glyph));
 a.append(paint);return a;
}
function decorateMapChests279(journey){
 for(const b of journey.querySelectorAll('.chest180')){
  if(b.classList.contains('chest279'))continue;
  const label=b.textContent.trim(),opened=label.includes('✓'),state=opened?'opened':b.disabled?'locked':'ready';
  b.classList.add('chest279');b.dataset.chest279=state;
  const art=awardArt279('chest');
  const text=designNode275('span','chestText279',label.replace(/^🎁\s*/u,''));
  b.replaceChildren(art,text);
  if(opened)b.setAttribute('aria-label',t('Treasure chest opened','Сандуқ кушода шуд','Сундук открыт'));
 }
}
function decorateRewardPages279(){
 const a=currentArticle270();if(!a||!a.classList.contains('rewardPage271')||a.classList.contains('rewardDecor279'))return;
 a.classList.add('rewardDecor279');
 const kinds={rewardHub271:'trophy',dailyPage271:'target',shopPage271:'coin',badgePage271:'medal',chestPage271:'chest',certPage271:'certificate',certificateView271:'certificate'};
 const title=a.querySelector(':scope > .rewardTitle271');
 if(title){const hero=designNode275('div','rewardHero279');title.before(hero);hero.append(title,awardArt279(kinds[a.id]||'medal'))}
 const tiles={daily271Open:'target',shop271Open:'heart',badges271Open:'medal',chests271Open:'chest',certs271Open:'certificate'};
 for(const b of a.querySelectorAll('.rewardTile271')){
  const icon=b.querySelector(':scope > i');
  if(icon){icon.classList.add('rewardTileIcon279');icon.replaceChildren(awardArt279(tiles[b.id]||'medal'))}
 }
 const badgeKinds=['glyph','glyph','trophy','star','star','glyph','glyph','glyph','medal','chest','glyph','certificate','certificate','certificate','certificate','certificate'];
 [...a.querySelectorAll('.badge271')].forEach((card,j)=>{
  const icon=card.querySelector('.badgeIcon271');
  if(icon){const kind=badgeKinds[j]||'medal',glyph=icon.textContent;icon.replaceChildren(awardArt279(kind,kind==='glyph'?glyph:''))}
 });
 const seal=a.querySelector('.certificateSeal271');
 if(seal)seal.replaceChildren(awardArt279('certificate'));
 for(const chest of a.querySelectorAll('.rewardChest271')){
  const h=chest.querySelector('h3');
  if(h){const row=designNode275('div','rewardChestHeading279');h.before(row);row.append(awardArt279('chest'),h)}
 }
}
function decorateResults279(){
 const a=currentArticle270();
 if(!a||!a.classList.contains('result270')||a.classList.contains('resultDecor279'))return;
 a.classList.add('resultDecor279');
 const metric=a.querySelector('.resultMetric270'),m=metric?.textContent.match(/(\d+)\s*\/\s*(\d+)/);
 // A finished quiz with mistakes gets a neutral silver completion medal, never a fabricated win.
 const kind=a.id==='completed270'||(m&&+m[2]>0&&+m[1]===+m[2])?'trophy':'medal';
 const stage=designNode275('div','resultStage279');stage.append(awardArt279(kind));
 stage.dataset.resultArt279=kind;a.prepend(stage);
}
