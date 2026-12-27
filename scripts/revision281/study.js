function deck281(){
 const done=new Set(s.done),saved=new Set(s.saved||[]),errors=new Set(reviewState273().items.map(i=>i.word).filter(Boolean));
 const seen=new Map(),memory=s.cards281||{};
 units.forEach((u,i)=>u.w.forEach(w=>{
  const key=w[0],id='w:'+key,m=memory[id],hard=errors.has(key)||m?.box===0;
  if(!w[1]||!w[2]||seen.has(key)||!(done.has(i+'-0')||hard||saved.has(key)||m))return;
  if(m?.due>Date.now())return;
  seen.set(key,{w,id,priority:hard?3:m?2:saved.has(key)?1:0,last:m?.last||0});
 }));
 return shuffle([...seen.values()]).sort((a,b)=>b.priority-a.priority||a.last-b.last);
}
function drill281(cards){
 let index=0,score=0;
 const a=page271(t('Word review','Такрори калимаҳо','Повторение слов'),'drill281');
 const pane=block271(a,'');
 function question(){
  pane.replaceChildren();
  if(index===cards.length){
   make271('h3',t('Correct answers','Ҷавобҳои дуруст','Верные ответы')+' · '+score+' / '+index,pane);
   button271(pane,'backDrill281',t('Back','Бозгашт','Назад'),goBack);return;
  }
  const {w,id}=cards[index],l=s.lang===2?2:1;
  const prompt=s.lang?w[0]:w[1]+' · '+w[2],col=s.lang?l:0,answer=w[col];
  const choices=[...new Set(shuffle(all.filter(v=>v[0]!==w[0]).map(v=>v[col]).filter(v=>v&&v!==answer)))].slice(0,3);
  make271('small',(index+1)+' / '+cards.length,pane);
  make271('h3',prompt,pane);
  const group=make271('div',null,pane),status=make271('p','',pane);
  status.setAttribute('role','status');
  let locked=false;
  for(const option of shuffle([answer,...choices])){
   const b=button271(group,'choice281_'+group.children.length,option,()=>{
    if(locked)return;locked=true;
    const ok=option===answer;
    for(const x of group.children){x.disabled=true;if(x.textContent===answer)x.classList.add('right281')}
    if(ok)score++;else b.classList.add('wrong281');
    const memory=s.cards281||(s.cards281={}),box=ok?Math.min(5,(memory[id]?.box||0)+1):0;
    const now=Date.now();
    memory[id]={box,last:now,due:now+[0,1,3,7,14,30][box]*86400000};
    const row=record281();row.cards=(row.cards||0)+1;
    save();fx(ok?'right':'wrong');
    status.textContent=(ok?'✓ ':'✗ ')+w[0]+' — '+w[l];
    button271(pane,'next281',t('Next','Баъдӣ','Далее'),()=>{index++;question()},false,true);
   });
  }
 }
 question();
}
function study281(parent){
 const panel=make271('section',null,null,'study281');panel.id='study281';
 const hero=parent.querySelector('.tabHero276,.rewardHero279');
 if(hero)hero.after(panel);else parent.prepend(panel);
 const row=record281(),xp=row.xp||0,goal=target281(),r=reviewState273();
 const line=make271('div',null,panel,'goal281');
 const label=make271('label',t('Daily goal','Ҳадафи рӯзона','Цель дня'),line);
 const pick=make271('select',null,line);pick.id='target281';label.htmlFor=pick.id;
 for(const n of [20,50,100,150])pick.add(new Option(n+' XP',n,false,n===goal));
 const value=make271('strong','',panel);value.id='value281';
 const meter=make271('progress',null,panel);meter.setAttribute('aria-label',label.textContent);
 function refresh(){const g=target281();meter.max=g;meter.value=xp;value.textContent=(xp>=g?'✓ ':'')+xp+' / '+g+' XP'}
 pick.onchange=()=>{s.goal281=Number(pick.value);save();refresh()};refresh();
 const week=Array.from({length:7},(_,i)=>{const date=shiftDay271(i-6);return {date,...s.week281[date]}});
 const sum=k=>week.reduce((n,x)=>n+(x[k]||0),0);
 const days=make271('details',null,panel);
 make271('summary',t('Last 7 days','7 рӯзи охир','За 7 дней')+' · '+sum('xp')+' XP · '+t('Lessons','Дарсҳо','Уроки')+' '+sum('lessons'),days);
 const chart=make271('div',null,days,'week281'),max=Math.max(1,...week.map(x=>x.xp||0));
 for(const d of week){
  const col=make271('div',null,chart);
  make271('b',d.xp??'–',col);
  const bar=make271('i',null,col);bar.style.height=(2+48*(d.xp||0)/max)+'px';
  make271('small',d.date.split('-').reverse().slice(0,2).join('/'),col);
  make271('span',d.lessons??'–',col);
 }
 make271('small',t('XP above, lessons below. A dash means no record.','Боло XP, поён дарсҳо. Тире маънои набудани маълумотро дорад.','Сверху XP, снизу уроки. Прочерк означает отсутствие данных.'),days);
 make271('p',t('Completed','Анҷомшуда','Пройдено')+' · '+done271().length+' / '+units.length*5+' · 🔥 '+streak271(),days);
 for(let i=0;i<5;i++)make271('div',levels271[i]+' · '+countLevel271(i)+' / '+totalLevel271(i),days);
 make271('p',t('Mistakes corrected','Хатоҳои ислоҳшуда','Исправлено ошибок')+' · '+r.corrected,days);
 const deck=deck281(),goalCards=3+Math.floor(Date.UTC(new Date().getFullYear(),new Date().getMonth(),new Date().getDate())/86400000)%3;
 const challenge=row.challenge||(row.challenge=deck.length&&goalCards!==4?['cards',Math.min(goalCards,deck.length)]:['lessons',goalCards-2]);save();
 const [type,n]=challenge,progress=row[type]||0;
 make271('div',(progress>=n?'✓ ':'')+t('Today','Имрӯз','Сегодня')+' · '+(type==='cards'?t('Review words','Калимаҳоро такрор кунед','Повторите слова'):t('Finish lessons','Дарсҳоро анҷом диҳед','Пройдите уроки'))+' '+Math.min(n,progress)+'/'+n,panel,'challenge281');
 if(deck.length)button271(panel,'words281',t('Review words','Такрори калимаҳо','Повторить слова')+' · '+Math.min(10,deck.length),()=>enter('drill281',()=>drill281(deck.slice(0,10)),[],'profile'),false,true);
 else make271('small',t('No words due. Complete a vocabulary lesson or save a word.','Ҳоло калимае барои такрор нест. Дарси луғатро анҷом диҳед ё калимаеро нигоҳ доред.','Нет слов для повторения. Пройдите урок лексики или сохраните слово.'),panel);
 const counts=reviewKinds273.map(k=>[k,r.items.filter(x=>x.category===k).length]).sort((a,b)=>b[1]-a[1]);
 const [kind,count]=counts[0];
 if(count)button271(panel,'focus281',t('Focus','Машқи тавсияшуда','Рекомендуем')+' · '+reviewNames273()[kind]+' ('+count+')',()=>{filter273=kind;openReviewRound273(kind)});
}
