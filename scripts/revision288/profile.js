function organize288(a){
 const hero=a.querySelector('.tabHero276'),settings=a.querySelector('#openSettings229');
 const panel=a.querySelector('#study281'),report=a.querySelector('#reports282');
 if(!hero||!settings||!panel)return;
 const title=txt=>designNode275('h3','group288',txt);
 const name=settings.textContent;
 settings.setAttribute('aria-label',name);
 const text=designNode275('span','',name);
 text.append(designNode275('small','',t('Language, sound & updates','Забон, садо ва навсозиҳо','Язык, звук и обновления')));
 settings.replaceChildren(text);
 const practice=a.querySelector(':scope > h3')||title('');
 practice.textContent=t('Practice','Машқҳо','Практика');
 practice.classList.add('group288');
 hero.after(settings,title(t('My progress','Пешрафти ман','Мой прогресс')),panel);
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
}
