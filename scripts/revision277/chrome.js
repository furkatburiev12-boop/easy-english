// Keep the existing navigation, lesson indices and completion classes.
// Decoration runs after the real page has rendered.
function decorateChrome277(){
 const brand=document.querySelector('header > b');
 if(brand&&!brand.classList.contains('brand277')){
  const old=brand.textContent.trim(),m=old.match(/^(Easy English)\s+(.+)$/);
  if(m){brand.classList.add('brand277');brand.replaceChildren(designNode275('span','brandName277',m[1]),document.createTextNode(' '),designNode275('span','brandVersion277',m[2]));}
 }
 const nav=document.getElementById('nav');
 if(nav){
  const buttons=[...nav.querySelectorAll(':scope > button')],calls=['home()','games()','vocab206()','profile()'];
  const standard=buttons.length===4&&buttons.every((b,i)=>b.getAttribute('onclick')===calls[i]);
  nav.classList.toggle('nav277',standard);
  if(standard)buttons.forEach((b,i)=>{
   b.dataset.nav277=['learn','games','books','profile'][i];
   const icon=b.querySelector('i');
   if(icon&&!icon.classList.contains('navIcon277')){
    icon.classList.add('navIcon277');icon.setAttribute('aria-hidden','true');
    icon.replaceChildren(...Array.from({length:3},(_,n)=>designNode275('span','navPiece277 navPiece'+n+'277')));
   }
   b.setAttribute('aria-current',b.classList.contains('active')?'page':'false');
  });
 }
 const journey=app.querySelector('.journey180');
 if(!journey||journey.classList.contains('journey277'))return;
 journey.classList.add('journey277');
 const bar=app.querySelector('.top177');
 if(bar){
  bar.classList.add('top277');
  const strong=bar.querySelector('strong');
  if(strong){
   const m=strong.textContent.match(/^(\d+)\/(\d+)/);
   if(m&&+m[2]>0){
    const progress=designNode275('span','levelTrack277'),fill=designNode275('i','levelFill277');
    progress.setAttribute('role','progressbar');progress.setAttribute('aria-label',t('Level progress','Пешрафти сатҳ','Прогресс уровня'));
    progress.setAttribute('aria-valuemin','0');progress.setAttribute('aria-valuemax',m[2]);progress.setAttribute('aria-valuenow',m[1]);
    fill.style.width=Math.max(0,Math.min(100,+m[1]/+m[2]*100))+'%';progress.append(fill);strong.append(progress);
   }
  }
  const exam=bar.querySelector('button[onclick="menu14()"]');
  if(exam)exam.setAttribute('aria-label',t('Examinations','Имтиҳонҳо','Экзамены'));
 }
 const tools=app.querySelector('.tools177');
 if(tools){
  tools.classList.add('tools277');
  for(const b of tools.querySelectorAll('button')){
   const title=b.textContent.trim(),m=title.match(/^(★|↻|❤️|✨)\s*(.+)$/u);
   const call=b.getAttribute('onclick')||'';
   b.dataset.tool277=call.includes('dictionary')?'words':call.includes('review')?'review':call.includes('recover')?'heart':call.includes('exam10')?'exam':'motion';
   if(m){b.replaceChildren(designNode275('i','toolIcon277',m[1]),document.createTextNode(' '),designNode275('span','toolLabel277',m[2]));b.querySelector('i').setAttribute('aria-hidden','true');}
  }
 }
 for(const land of journey.querySelectorAll('.land180')){
  const sign=land.querySelector('.sign180');
  if(sign){
   const m=sign.textContent.trim().match(/^(.*?)\s*·\s*(\d+)\/5$/);
   if(m){
    sign.classList.add('topicSign277');
    const title=designNode275('span','topicName277',m[1]),count=designNode275('span','topicCount277',m[2]+'/5');
    const meter=designNode275('span','topicMeter277');
    meter.setAttribute('aria-hidden','true');
    for(let k=0;k<5;k++)meter.append(designNode275('i',k<+m[2]?'filled277':''));
    sign.replaceChildren(title,count,meter);
    // Retain the original accessible heading text while the visual separator is a pill.
    sign.setAttribute('aria-label',m[1]+' · '+m[2]+'/5');
   }
  }
  land.querySelectorAll('.stop180').forEach((stop,j)=>{
   const b=stop.querySelector('.platform180');
   if(!b)return;
   stop.dataset.skill277=['words','grammar','practice','conversation','reading','game'][j]||'words';
   // Previously a completed lesson replaced its skill icon with a check.
   // Keep the lesson symbol visible and draw a separate completion badge in CSS.
   if(j<5)b.innerHTML=icon81(j);
   if(j<5&&b.classList.contains('done180')){
    b.setAttribute('aria-description',t('Completed','Анҷомшуда','Пройдено'));
   }else if(b.classList.contains('next180')){
    b.setAttribute('aria-description',t('Next lesson','Дарси навбатӣ','Следующий урок'));
   }
  });
 }
}
