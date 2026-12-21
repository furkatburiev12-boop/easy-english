// Revision 271: offline rewards hub. Integrates the existing navigation controller.
// Existing hearts, XP, completion IDs, old daily claims and opened chests stay valid.
const range271=[0,12,32,52,72,92],levels271=['A1','A2','B1','B2','C1'];
const chestCoins271=15,heartPrice271=25,dailyBonus271=10;
function whole271(n){return Number.isFinite(n)&&n>=0?Math.floor(n):0}
function validDay271(x){return typeof x==='string'&&/^\d{4}-\d{1,2}-\d{1,2}$/.test(x)}
function shiftDay271(k,base=new Date()){let d=new Date(base);d.setDate(d.getDate()+k);return day(d)}
function dates271(x){return Array.isArray(x)?[...new Set(x.filter(validDay271))]:[]}
function rewardState271(){
 let r=s.rewards271;
 if(!r||typeof r!=='object'||Array.isArray(r))r=s.rewards271={};
 r.bestStreak=Math.max(whole271(r.bestStreak),whole271(s.streak));
 r.days=dates271(r.days);r.dailyClaims=dates271(r.dailyClaims);r.bonusClaims=dates271(r.bonusClaims);
 if(!r.certificates||typeof r.certificates!=='object'||Array.isArray(r.certificates))r.certificates={};
 if(typeof r.name!=='string')r.name='';
 if(!r.migrated){
  // The old streak was a consecutive-day counter. Reconstruct its recent known days only.
  if(validDay271(s.day)&&whole271(s.streak)){
   const part=s.day.split('-').map(Number),last=new Date(part[0],part[1]-1,part[2],12);
   for(let k=0;k<Math.min(whole271(s.streak),31);k++)r.days.push(shiftDay271(-k,last));
   r.days=dates271(r.days);
  }
  r.migrated=true;
 }
 const d=s.daily177;
 if(d&&d.claimed&&validDay271(d.date)&&!r.dailyClaims.includes(d.date))r.dailyClaims.push(d.date);
 s.coins177=whole271(s.coins177);
 return r;
}
function streak271(){return s.day===day()||s.day===shiftDay271(-1)?whole271(s.streak):0}
function done271(){return [...new Set(s.done.filter(x=>typeof x==='string'&&/^\d+-[0-4]$/.test(x)&&+x.split('-')[0]<92))]}
function countLevel271(k){let n=0;for(let i=range271[k];i<range271[k+1];i++)n+=unitCount81(i);return n}
function totalLevel271(k){return (range271[k+1]-range271[k])*5}
function opened271(){return [...new Set(s.chests.filter(i=>Number.isInteger(i)&&i>=0&&i<92))].length}
function ready271(){return units.slice(0,92).map((u,i)=>i).filter(i=>unitCount81(i)===5&&!s.chests.includes(i))}
const previousEarn271=earn;
earn=function(n){
 const state=rewardState271(),ret=previousEarn271(n);
 if(n>0){const now=day();if(!state.days.includes(now))state.days.push(now);state.bestStreak=Math.max(state.bestStreak,whole271(s.streak));save()}
 return ret;
};
const make271=(tag,text,parent,cls)=>{
 const el=document.createElement(tag);if(text!==undefined&&text!==null)el.textContent=text;if(cls)el.className=cls;if(parent)parent.append(el);return el
};
function button271(parent,id,text,action,disabled=false,primary=false){
 const b=make271('button',text,parent,primary?'rewardPrimary271':'rewardButton271');
 b.id=id;b.type='button';b.disabled=!!disabled;b.onclick=action;return b
}
function block271(parent,title,cls=''){
 const box=make271('section',null,parent,'rewardSection271 '+cls);make271('h3',title,box);return box
}
function page271(title,id){
 show('<article class="rewardPage271"></article>');const a=app.querySelector('.rewardPage271');a.id=id;
 make271('h2',title,a,'rewardTitle271');nav206(3);return a
}
function bar271(parent,value,max,label){
 const p=make271('progress',null,parent);p.max=Math.max(1,max);p.value=Math.max(0,Math.min(max,value));p.setAttribute('aria-label',label);return p
}
function stats271(parent,pairs){
 const grid=make271('div',null,parent,'rewardStats271');
 for(const [value,label] of pairs){const item=make271('div',null,grid,'rewardStat271');make271('strong',value,item);make271('small',label,item)}
 return grid
}
function note271(text){const p=document.getElementById('rewardStatus271');if(p){p.textContent=text;p.hidden=false}}
function brief271(parent,text){make271('p',text,parent,'rewardHint271')}
function week271(parent){
 const r=rewardState271(),row=make271('div',null,parent,'rewardWeek271');
 const names=[['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],['Яш','Дш','Сш','Чш','Пш','Ҷм','Шб'],['Вс','Пн','Вт','Ср','Чт','Пт','Сб']][s.lang]||['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
 for(let i=-6;i<=0;i++){
  const d=new Date();d.setDate(d.getDate()+i);const date=day(d),done=r.days.includes(date);
  const cell=make271('div',null,row,'rewardDay271'+(done?' rewardDayDone271':'')+(i===0?' rewardToday271':''));
  make271('span',names[d.getDay()],cell);make271('b',done?'✓':'·',cell);
  cell.setAttribute('aria-label',date+' · '+(done?t('Studied','Омӯзиш шуд','Занятие выполнено'):t('No study recorded','Омӯзиш сабт нашудааст','Нет занятия')));
 }
}
function dashboard271(){
 const r=rewardState271(),a=page271('🎁 '+t('Rewards & achievements','Мукофотҳо ва дастовардҳо','Награды и достижения'),'rewardHub271');
 stats271(a,[['🪙 '+s.coins177,t('Coins','Тангаҳо','Монеты')],['🔥 '+streak271(),t('Day streak','Рӯз пайиҳам','Дней подряд')],['⭐ '+s.xp,'XP']]);
 const streak=block271(a,t('Your learning streak','Омӯзиши пайдарпай','Серия занятий'));
 week271(streak);brief271(streak,t('Best streak','Рекорди пайдарпай','Лучшая серия')+' · '+r.bestStreak+' '+t('days','рӯз','дн.'));
 const shortcuts=make271('div',null,a,'rewardLinks271');
 const d=daily177();
 for(const [id,icon,label,sub,fn] of [
  ['daily271','🎯',t('Daily challenges','Ҳадафҳои рӯз','Задания дня'),d.claimed||r.dailyClaims.includes(day())?t('Reward collected','Мукофот гирифта шуд','Награда получена'):[d.lessons,d.vocab,d.reading].filter(n=>n>0).length+'/3',()=>tasks177()],
  ['shop271','❤️',t('Coin shop','Мағозаи тангаҳо','Магазин монет'),heartPrice271+' 🪙 / +1 ❤️',()=>openShop271()],
  ['badges271','🏅',t('Achievements','Дастовардҳо','Достижения'),badgesData271().filter(b=>b[3]>=b[4]).length+'/'+badgesData271().length,()=>openBadges271()],
  ['chests271','🎁',t('Treasure chests','Сандуқҳои мукофот','Сундуки'),ready271().length+' '+t('ready','омода','готово'),()=>openChests271()],
  ['certs271','🎓',t('Certificates','Шаҳодатномаҳо','Сертификаты'),levels271.filter((_,k)=>countLevel271(k)===totalLevel271(k)).length+'/5',()=>openCerts271()]
 ]){
  const b=button271(shortcuts,id+'Open','',fn);b.classList.add('rewardTile271');
  make271('i',icon,b);make271('strong',label,b);make271('small',sub,b)
 }
}
function dailyView271(){
 const a=page271('🎯 '+t('Daily challenges','Ҳадафҳои рӯз','Задания дня'),'dailyPage271'),r=rewardState271(),d=daily177(),now=day();
 const targets=[
  ['📘',t('Complete a lesson','Як дарсро анҷом диҳед','Завершите урок'),d.lessons],
  ['🔤',t('Finish a vocabulary lesson','Дарси луғатро анҷом диҳед','Завершите урок словаря'),d.vocab],
  ['📖',t('Finish a reading lesson','Дарси хонишро анҷом диҳед','Завершите урок чтения'),d.reading]
 ];
 const sec=block271(a,t('Daily reward · 50 coins','Мукофоти рӯз · 50 танга','Ежедневная награда · 50 монет'));
 for(const [icon,label,value] of targets){
  const row=make271('div',null,sec,'rewardGoal271');make271('span',icon,row);make271('strong',label,row);make271('b',value>0?'✓':'0/1',row,value>0?'rewardDone271':'');
  bar271(sec,value>0?1:0,1,label)
 }
 const claimed=!!d.claimed||r.dailyClaims.includes(now),ready=targets.every(x=>x[2]>0);
 button271(sec,'claimDaily271',claimed?'✓ '+t('Collected','Гирифта шуд','Получено'):'🪙 +50 · '+t('Collect','Гиред','Получить'),()=>{if(claimDaily271())dailyView271()},claimed||!ready,true);
 const bonus=block271(a,t('Extra challenge','Ҳадафи иловагӣ','Дополнительное задание'));
 const xp=s.day===now?whole271(s.daily):0,bonusClaimed=r.bonusClaims.includes(now);
 brief271(bonus,t('Earn 50 learning XP today','Имрӯз 50 XP аз омӯзиш гиред','Заработайте 50 XP за занятия сегодня')+' · '+Math.min(50,xp)+'/50 XP');
 bar271(bonus,xp,50,t('Learning XP','Холи омӯзиш','XP за занятия'));
 button271(bonus,'claimBonus271',bonusClaimed?'✓ '+t('Collected','Гирифта шуд','Получено'):'🪙 +'+dailyBonus271+' · '+t('Collect','Гиред','Получить'),()=>{if(claimBonus271())dailyView271()},bonusClaimed||xp<50,true);
 brief271(a,t('Challenges reset each day. Each reward can be collected once.','Ҳадафҳо ҳар рӯз нав мешаванд. Ҳар мукофот танҳо як бор гирифта мешавад.','Задания обновляются ежедневно. Каждую награду можно получить один раз.'));
}
function claimDaily271(){
 const r=rewardState271(),d=daily177(),now=day();
 if(d.claimed||r.dailyClaims.includes(now)||!(d.lessons>0&&d.vocab>0&&d.reading>0))return false;
 d.claimed=true;r.dailyClaims.push(now);s.coins177+=50;save();celebrate();return true
}
function claimBonus271(){
 const r=rewardState271(),now=day();
 if(r.bonusClaims.includes(now)||s.day!==now||whole271(s.daily)<50)return false;
 r.bonusClaims.push(now);s.coins177+=dailyBonus271;save();celebrate();return true
}
// Chests retain the old one-time 25 XP. Chest XP is not study XP or a new streak day.
function collectChest271(i){
 rewardState271();
 if(!Number.isInteger(i)||i<0||i>=92||unitCount81(i)!==5||s.chests.includes(i))return false;
 s.chests.push(i);s.xp+=25;s.coins177+=chestCoins271;save();celebrate();return true
}
claim81=function(i){if(collectChest271(i)){home()}};
function chestsView271(){
 const a=page271('🎁 '+t('Treasure chests','Сандуқҳои мукофот','Сундуки'),'chestPage271'),ready=ready271();
 stats271(a,[[opened271()+'/92',t('Opened','Кушодашуда','Открыто')],[String(ready.length),t('Ready','Омода','Готово')]]);
 brief271(a,t('Complete all five lessons in a topic to open its chest. New chests contain 25 XP and 15 coins.','Панҷ дарси мавзӯъро анҷом диҳед, то сандуқ кушода шавад. Сандуқҳои нав 25 XP ва 15 танга медиҳанд.','Завершите пять уроков темы, чтобы открыть сундук. Новые сундуки содержат 25 XP и 15 монет.'));
 if(!ready.length){const sec=block271(a,t('No unopened rewards yet','Ҳоло сандуқи омода нест','Пока нет готовых сундуков'));button271(sec,'chestLearn271',t('Continue learning','Омӯзишро идома диҳед','Продолжить обучение'),()=>home(),false,true);return}
 for(const i of ready){
  const sec=block271(a,levels271[lev206(i)]+' · '+units[i].name[s.lang],'rewardChest271');
  button271(sec,'claimChest271_'+i,'🎁 '+t('Open','Кушоед','Открыть')+' · +25 XP · +15 🪙',()=>{if(collectChest271(i))chestsView271()},false,true)
 }
}
function shopView271(){
 const a=page271('🪙 '+t('Coin shop','Мағозаи тангаҳо','Магазин монет'),'shopPage271');rewardState271();
 stats271(a,[['🪙 '+s.coins177,t('Balance','Тавозун','Баланс')],['❤️ '+s.hearts+'/5',t('Hearts','Дилҳо','Сердца')]]);
 const sec=block271(a,'❤️ '+t('Restore one heart','Як дил барқарор кунед','Восстановить одно сердце'));
 brief271(sec,t('Cost','Нарх','Цена')+' · '+heartPrice271+' 🪙');
 const full=s.hearts>=5,poor=s.coins177<heartPrice271;
 button271(sec,'buyHeart271',full?t('Hearts are full','Дилҳо пур ҳастанд','Все сердца полные'):poor?t('Not enough coins','Танга намерасад','Недостаточно монет'):t('Spend 25 coins · +1 heart','25 танга · +1 дил','25 монет · +1 сердце'),()=>{
  if(buyHeart271()){shopView271();note271(t('Heart restored!','Дил барқарор шуд!','Сердце восстановлено!'))}
 },full||poor,true);
 const p=make271('p','',a,'rewardNotice271');p.id='rewardStatus271';p.hidden=true;p.setAttribute('role','status');
 const free=block271(a,t('Free heart practice','Машқи ройгон барои дил','Бесплатная тренировка'));
 brief271(free,t('Restore a heart by practising, without spending coins.','Бо машқ кардан дилро бе сарфи танга барқарор кунед.','Восстановите сердце тренировкой, не тратя монеты.'));
 button271(free,'practiceHeart271','❤️ '+t('Practise','Машқ кунед','Тренироваться'),()=>recover81(),full);
 brief271(a,t('Coins are virtual rewards used only in this app.','Тангаҳо мукофоти маҷозӣ буда, танҳо дар ин барнома истифода мешаванд.','Монеты — виртуальная награда только для этого приложения.'));
}
function buyHeart271(){
 rewardState271();if(!Number.isInteger(s.hearts)||s.hearts<0||s.hearts>=5||s.coins177<heartPrice271)return false;
 s.coins177-=heartPrice271;s.hearts++;save();return true
}
function badgesData271(){
 const r=rewardState271(),d=done271().length,ch=opened271(),xp=whole271(s.xp),st=r.bestStreak;
 return [
  ['👣',t('First step','Қадами аввал','Первый шаг'),t('Lessons completed','Дарсҳои анҷомшуда','Уроков завершено'),d,1],
  ['📚',t('Book lover','Китобдӯст','Книголюб'),t('Lessons completed','Дарсҳои анҷомшуда','Уроков завершено'),d,25],
  ['🏆',t('Dedicated learner','Омӯзандаи фаъол','Усердный ученик'),t('Lessons completed','Дарсҳои анҷомшуда','Уроков завершено'),d,100],
  ['⭐',t('Rising star','Ситораи нав','Восходящая звезда'),'XP',xp,100],
  ['🌟',t('Star explorer','Сайёҳи ситораҳо','Звёздный исследователь'),'XP',xp,500],
  ['💎',t('XP champion','Қаҳрамони XP','Чемпион XP'),'XP',xp,1000],
  ['🔥',t('3-day streak','3 рӯз пайиҳам','3 дня подряд'),t('Best streak','Рекорди пайдарпай','Лучшая серия'),st,3],
  ['🔥',t('7-day streak','7 рӯз пайиҳам','7 дней подряд'),t('Best streak','Рекорди пайдарпай','Лучшая серия'),st,7],
  ['🏅',t('30-day streak','30 рӯз пайиҳам','30 дней подряд'),t('Best streak','Рекорди пайдарпай','Лучшая серия'),st,30],
  ['🎁',t('First treasure','Сандуқи аввал','Первое сокровище'),t('Chests opened','Сандуқҳои кушода','Сундуков открыто'),ch,1],
  ['🗝️',t('Treasure hunter','Ҷӯяндаи ганҷ','Искатель сокровищ'),t('Chests opened','Сандуқҳои кушода','Сундуков открыто'),ch,10],
  ...levels271.map((l,k)=>['🎓',l+' '+t('completed','анҷом ёфт','завершён'),t('Lessons completed','Дарсҳои анҷомшуда','Уроков завершено'),countLevel271(k),totalLevel271(k)])
 ]
}
function badgeView271(){
 const a=page271('🏅 '+t('Achievements','Дастовардҳо','Достижения'),'badgePage271'),badges=badgesData271();
 brief271(a,badges.filter(x=>x[3]>=x[4]).length+'/'+badges.length+' '+t('badges earned','нишон гирифта шуд','значков получено'));
 const grid=make271('div',null,a,'badgeGrid271');
 for(const [icon,name,label,value,target] of badges){
  const won=value>=target,card=make271('section',null,grid,'badge271'+(won?' earned271':' locked271'));
  make271('div',icon,card,'badgeIcon271');make271('strong',name,card);make271('small',label,card);
  make271('b',Math.min(value,target)+'/'+target,card);bar271(card,value,target,label);
  make271('span',won?'✓ '+t('Earned','Гирифта шуд','Получен'):'🔒 '+t('Locked','Баста','Закрыт'),card,'badgeStatus271')
 }
}
function certificateList271(){
 const a=page271('🎓 '+t('Level certificates','Шаҳодатномаҳои сатҳ','Сертификаты уровней'),'certPage271');
 brief271(a,t('Finish every lesson in a level to unlock its app completion certificate.','Ҳамаи дарсҳои сатҳро анҷом диҳед, то шаҳодатномаи барнома дастрас шавад.','Завершите все уроки уровня, чтобы получить сертификат приложения.'));
 for(let k=0;k<5;k++){
  const value=countLevel271(k),total=totalLevel271(k),sec=block271(a,levels271[k]+' · '+value+'/'+total);
  bar271(sec,value,total,levels271[k]);button271(sec,'certificate271_'+k,value===total?'🎓 '+t('View certificate','Шаҳодатномаро бинед','Просмотреть сертификат'):'🔒 '+(total-value)+' '+t('lessons remaining','дарс боқӣ монд','уроков осталось'),()=>openCertificate271(k),value!==total,value===total)
 }
}
function certificateView271(k){
 if(!Number.isInteger(k)||k<0||k>4||countLevel271(k)!==totalLevel271(k)){certificateList271();return}
 const r=rewardState271(),l=levels271[k];if(!validDay271(r.certificates[l])){r.certificates[l]=day();save()}
 const a=page271('🎓 '+t('Level certificate','Шаҳодатномаи сатҳ','Сертификат уровня'),'certificateView271');
 const cert=make271('section',null,a,'certificate271');make271('span','EASY ENGLISH',cert,'certificateBrand271');
 make271('div','🎓',cert,'certificateSeal271');
 make271('h3',t('Certificate of completion','Шаҳодатномаи хатм','Сертификат о завершении'),cert);
 make271('div',l,cert,'certificateLevel271');
 const name=make271('p',r.name.trim()||t('Learner','Омӯзанда','Учащийся'),cert,'certificateName271');
 make271('p',t('Completed all lessons','Ҳамаи дарсҳо анҷом ёфтанд','Все уроки завершены')+' · '+totalLevel271(k)+'/'+totalLevel271(k),cert);
 make271('p',t('Issued','Дода шуд','Выдан')+' · '+r.certificates[l],cert,'certificateDate271');
 make271('small',t('In-app achievement · Not an accredited language qualification','Дастоварди барнома · Шаҳодатномаи расмии забонӣ нест','Достижение приложения · Не официальный языковой диплом'),cert);
 const label=make271('label',t('Your name (optional)','Номи шумо (ихтиёрӣ)','Ваше имя (необязательно)'),a);label.htmlFor='certificateName271';
 const input=make271('input',null,a);input.id='certificateName271';input.type='text';input.maxLength=60;input.value=r.name;input.autocomplete='name';
 input.oninput=()=>{r.name=input.value.slice(0,60);name.textContent=r.name.trim()||t('Learner','Омӯзанда','Учащийся');save()};
 brief271(a,t('Take a screenshot to keep or share your certificate.','Барои нигоҳ доштан ё фиристодан, акси экран гиред.','Сделайте снимок экрана, чтобы сохранить сертификат или поделиться им.'));
}
function openBadges271(){return enter('badges271',badgeView271,[],'profile')}
function openShop271(){return enter('shop271',shopView271,[],'profile')}
function openChests271(){return enter('chests271',chestsView271,[],'profile')}
function openCerts271(){return enter('certs271',certificateList271,[],'profile')}
function openCertificate271(k){if(Number.isInteger(k)&&k>=0&&k<=4&&countLevel271(k)===totalLevel271(k))return enter('certificate271',certificateView271,[k],'profile')}
rewards177=(...a)=>enter('rewards271',dashboard271,a,'profile');
tasks177=(...a)=>enter('tasks271',dailyView271,a,'profile');
claim177=()=>{if(claimDaily271())dailyView271()};
const oldProfile271=roots.profile;
roots.profile=function(...args){
 const ret=oldProfile271(...args),a=app.querySelector('article');rewardState271();
 if(a){
  const oldStreak=Array.from(a.querySelectorAll(':scope > p')).find(p=>p.textContent.trim().startsWith('🔥'));
  if(oldStreak)oldStreak.textContent='🔥 '+streak271()+' '+t('days','рӯз','дн.');
  const b=make271('button','🎁 '+t('Rewards & achievements','Мукофотҳо ва дастовардҳо','Награды и достижения'),null,'profileRewards271');b.id='openRewards271';b.type='button';b.onclick=()=>rewards177();
  const settings=a.querySelector('#openSettings229');if(settings)settings.after(b);else a.prepend(b);
 }
 return ret
};
const oldHome271=roots.home;
function decorateChests271(){
 const chests=app.querySelectorAll('.chest180');
 for(const b of chests){
  if(b.textContent.includes('✓'))continue;
  b.textContent='🎁 25 XP · 15 🪙';
  b.classList.toggle('chestReady271',!b.disabled);
  b.setAttribute('aria-label',t('Topic chest · 25 XP and 15 coins','Сандуқи мавзӯъ · 25 XP ва 15 танга','Сундук темы · 25 XP и 15 монет'))
 }
}
roots.home=function(...args){const ret=oldHome271(...args);decorateChests271();return ret};
rewardState271();decorateChests271();save();
