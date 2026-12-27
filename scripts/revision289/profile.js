function organize288(a){
 const hero=a.querySelector('.tabHero276'),settings=a.querySelector('#openSettings229');
 const panel=a.querySelector('#study281'),report=a.querySelector('#reports282');
 if(!hero||!settings||!panel)return;
 const title=txt=>designNode275('h3','group288',txt);
 const practice=a.querySelector(':scope > h3')||title('');
 practice.textContent=t('Practice','Машқҳо','Практика');
 practice.classList.add('group288');
 hero.after(title(t('My progress','Пешрафти ман','Мой прогресс')),panel);
 const rewards=a.querySelector('#openRewards271');
 const actions=Array.from(a.querySelectorAll(':scope > button')).filter(b=>b!==settings&&b!==rewards);
 const tasks=designNode275('div','practice288');
 const challenge=panel.querySelector('.challenge281');
 if(challenge)while(challenge.nextElementSibling)tasks.append(challenge.nextElementSibling);
 if(rewards)a.append(rewards);
 a.append(practice);
 if(tasks.childElementCount)a.append(tasks);
 a.append(...actions);
 if(report)a.append(title(t('Reports','Ҳисоботҳо','Отчёты')),report);
 a.append(settings);
 const icons={
  openSettings229:'M12 2v3m0 14v3M2 12h3m14 0h3M5 5l2 2m10 10 2 2M5 19l2-2M17 7l2-2 M19 12a7 7 0 1 1-14 0 7 7 0 1 1 14 0 M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  openRewards271:'M3 8h18v4H3z M5 12v9h14v-9M12 8v13M12 8C2 8 5-3 12 8C19-3 22 8 12 8',
  profileReview273:'M3 5v6h6M3 11a9 9 0 1 1 2 7M9 13l2 2 5-6',
  focus281:'M21 12a9 9 0 1 1-9-9M16 12a4 4 0 1 1-4-4M12 12l9-9m-4 0v4h4',
  words281:'M3 7h14v14H3z M7 3h14v14M7 12h6m-6 4h4',
  exam:'M5 3h14v18H5zM8 9l2 2 5-5M8 15h8m-8 3h5',
  report:'M3 3v18h18M8 17v-5m5 5V6m5 11V9',
  book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14'
 };
 for(const b of a.querySelectorAll(':scope > button,.practice288 button,#reports282 > summary')){
  const name=b.textContent.trim();
  if(!b.hasAttribute('aria-label'))b.setAttribute('aria-label',name);
  const key=b.tagName==='SUMMARY'?'report':(b.getAttribute('onclick')||'').includes('menu14')?'exam':b.id;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  svg.innerHTML='<path d="'+(icons[key]||icons.book)+'" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/>';
  b.classList.add('action289');
  b.replaceChildren(svg,designNode275('span','',name.replace(/^[⚙🎁★↻📝️\s]+/u,'')));
 }
}
