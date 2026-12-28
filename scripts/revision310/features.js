// Personal progression: local XP only. No network account or leaderboard.
const ranks310=[
 [0,'🌱','👤','#a68bd8','New learner','Омӯзандаи нав','Новый ученик'],
 [100,'🥉','🦊','#c98d5c','Beginner','Навомӯз','Начинающий'],
 [500,'🥈','🦉','#aebccd','Active Learner','Омӯзандаи фаъол','Активный ученик'],
 [1000,'🥇','🦁','#e9bb55','English Explorer','Кошифи забони англисӣ','Исследователь английского'],
 [2500,'🏆','🐯','#e2a747','English Champion','Қаҳрамони забони англисӣ','Чемпион английского'],
 [5000,'💎','🦋','#66cddf','English Master','Устоди забони англисӣ','Мастер английского'],
 [10000,'👑','🐉','#f8dc7a','English Legend','Афсонаи забони англисӣ','Легенда английского']
];
const rankName310=r=>t(r[4],r[5],r[6]);
const currentRank310=()=>ranks310.reduce((a,r)=>whole271(s.xp)>=r[0]?r:a,ranks310[0]);
const avatar310=()=>ranks310.find(r=>r[0]===s.avatar310&&whole271(s.xp)>=r[0])||ranks310[0];
function rankSummary310(parent){
 const r=currentRank310(),next=ranks310[ranks310.indexOf(r)+1],box=make271('section',null,parent,'rankSummary310');
 make271('strong',r[1]+' '+rankName310(r),box,'rankName310');
 if(next){
  make271('small',whole271(s.xp)+' / '+next[0]+' XP · '+rankName310(next),box);
  bar271(box,whole271(s.xp)-r[0],next[0]-r[0],t('Progress to next rank','Пешрафт то дараҷаи навбатӣ','Прогресс до следующего ранга'));
 }else make271('small',t('Highest rank reached','Дараҷаи баландтарин ба даст омад','Высший ранг достигнут'),box);
 return box;
}
function avatarMark310(parent,r){const icon=make271('span',r[2],parent,'avatarMark310');icon.style.setProperty('--avatarBorder310',r[3]);return icon}
function avatarView310(){
 const a=page271('👤 '+t('Profile avatars','Аватарҳои профил','Аватары профиля'),'avatarPage310');
 rankSummary310(a);brief271(a,t('Choose an avatar and its decorative frame. Earn XP to unlock more.','Аватар ва чорчӯбаи онро интихоб кунед. Барои кушодани дигарон XP гиред.','Выберите аватар и рамку. Зарабатывайте XP, чтобы открыть новые.'));
 const grid=make271('div',null,a,'avatars310');
 for(const r of ranks310){
  const ready=whole271(s.xp)>=r[0],selected=avatar310()===r;
  const b=button271(grid,'avatar310-'+r[0],'',()=>{if(whole271(s.xp)<r[0])return;s.avatar310=r[0];save();render(view)},!ready,selected);
  b.classList.add('avatarChoice310');b.setAttribute('aria-pressed',String(selected));avatarMark310(b,r);
  make271('strong',rankName310(r),b);make271('small',selected?t('Selected','Интихоб шуд','Выбран'):ready?t('Select','Интихоб кунед','Выбрать'):'🔒 '+r[0]+' XP',b);
 }
}
function openAvatars310(){return enter('avatars310',avatarView310,[],'profile')}
const priorBadge310=badgeView271;
badgeView271=function(){
 priorBadge310();
 const a=document.getElementById('badgePage271'),grid=a.querySelector('.badgeGrid271'),section=make271('section',null,null,'rewardSection271 rankSection310');
 make271('h3',t('Personal ranks','Дараҷаҳои шахсӣ','Личные ранги'),section);rankSummary310(section);
 for(const r of ranks310.slice(1)){
  const row=make271('div',null,section,'rankRow310');
  make271('span',r[1],row);make271('strong',rankName310(r),row);make271('small',(whole271(s.xp)>=r[0]?'✓ ':'🔒 ')+r[0]+' XP',row);
 }
 button271(section,'avatarsFromRank310',t('Choose profile avatar','Интихоби аватар','Выбрать аватар'),openAvatars310);
 grid.before(section);
};
const bonusGames310=[
 ['marathon',500,'🧠','Word Marathon','Марафони калимаҳо','Словарный марафон','Choose the correct English word in ten questions.','Дар даҳ савол калимаи дурусти англисиро интихоб кунед.','Выберите правильное английское слово в десяти вопросах.'],
 ['scramble',1000,'🧩','Word Detective','Муаммои калимаҳо','Словесный детектив','Unscramble English letters to form a word.','Ҳарфҳои англисиро ба тартиб дароварда, калима созед.','Расставьте английские буквы по порядку, чтобы составить слово.']
];
const gameName310=g=>t(g[3],g[4],g[5]);
function bonusMenu310(){
 const a=page271('🎮 '+t('Bonus games','Бозиҳои иловагӣ','Бонусные игры'),'bonusMenu310');nav206(1);
 for(const g of bonusGames310){
  const box=block271(a,g[2]+' '+gameName310(g));brief271(box,t(g[6],g[7],g[8]));
  button271(box,'bonus310-'+g[0],whole271(s.xp)>=g[1]?t('Play','Бозӣ кардан','Играть'):'🔒 '+g[1]+' XP',()=>startBonus310(g[0]),whole271(s.xp)<g[1],true);
 }
}
function openBonus310(){return enter('bonusMenu310',bonusMenu310,[],'games')}
function startBonus310(id){
 const g=bonusGames310.find(x=>x[0]===id);if(!g||whole271(s.xp)<g[1])return;
 const bounds=[0,12,32,52,72,units.length],lang=s.lang===2?2:1;
 const bank=units.slice(bounds[level]??0,bounds[level+1]??12).flatMap(u=>u.w).filter(w=>typeof w[0]==='string'&&typeof w[lang]==='string'&&w[lang].trim());
 let items=[...new Map(bank.map(w=>[w[0].toLowerCase(),w])).values()];
 if(id==='scramble')items=items.filter(w=>/^[a-z]{4,10}$/i.test(w[0])&&new Set(w[0].toLowerCase()).size>1);
 const chosen=shuffle(items).slice(0,10);if(!chosen.length)return;
 const questions=chosen.map(w=>{
  const answer=w[0],choices=shuffle([answer,...shuffle(items.filter(x=>x[0].toLowerCase()!==answer.toLowerCase()&&x[lang]!==w[lang])).slice(0,3).map(x=>x[0])]);
  let mixed=shuffle([...answer.toLowerCase()]).join('');
  if(mixed===answer.toLowerCase())mixed=[...answer.toLowerCase()].reverse().join('');
  if(mixed===answer.toLowerCase())mixed=answer.toLowerCase().slice(1)+answer.toLowerCase()[0];
  return {answer,translation:w[lang],choices,mixed};
 });
 const round={g,questions,pos:0,score:0,answered:null};
 return enter('bonusRound310',bonusRound310,[round],'games');
}
function bonusRound310(round){
 const {g,questions}=round,a=page271(g[2]+' '+gameName310(g),'bonusRound310');nav206(1);
 if(whole271(s.hearts)<=0&&round.answered===null&&round.pos<questions.length){
  brief271(a,t('No hearts left. Restore a heart to continue.','Дилҳо тамом шуданд. Барои идома як дилро барқарор кунед.','Сердца закончились. Восстановите сердце, чтобы продолжить.'));
  button271(a,'bonusRecover310',t('Restore a heart','Барқарор кардани дил','Восстановить сердце'),()=>window.openStats308('heart'),false,true);return;
 }
 if(round.pos>=questions.length){make271('h3','🏆 '+round.score+'/'+questions.length,a);brief271(a,'+'+(round.score*5)+' XP');button271(a,'bonusDone310',t('Done','Анҷом','Готово'),()=>goBack(),false,true);return}
 const q=questions[round.pos];make271('small',(round.pos+1)+' / '+questions.length,a);bar271(a,round.pos,questions.length,t('Game progress','Пешрафти бозӣ','Прогресс игры'));
 make271('h3',q.translation,a,'bonusPrompt310');
 const answered=round.answered;
 const respond=value=>{
  if(round.answered!==null||s.hearts<=0)return;
  const ok=String(value).trim().toLowerCase()===q.answer.toLowerCase();
  round.answered=ok?'right':'wrong';
  if(ok){round.score++;earn(5)}else{s.hearts=Math.max(0,s.hearts-1);save()}
  fx(ok?'right':'wrong');render(view);
 };
 if(g[0]==='marathon'){
  const opts=make271('div',null,a,'bonusOptions310');
  for(const [i,word] of q.choices.entries())button271(opts,'bonusAnswer310-'+i,word,()=>respond(word),answered!==null);
 }else{
  make271('strong',q.mixed.toUpperCase().split('').join('  '),a,'bonusLetters310');
  const input=make271('input',null,a,'bonusInput310');input.id='bonusInput310';input.type='text';input.placeholder=t('Type the English word','Калимаи англисиро нависед','Введите английское слово');input.autocomplete='off';input.disabled=answered!==null;
  const check=button271(a,'bonusCheck310',t('Check','Санҷидан','Проверить'),()=>{if(input.value.trim())respond(input.value)},answered!==null,true);
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();check.click()}});
 }
 if(answered!==null){
  make271('p',answered==='right'?'✓ +5 XP':'✗ '+q.answer,a,'bonusFeedback310 '+answered);
  button271(a,'bonusNext310',t('Next','Навбатӣ','Далее'),()=>{round.pos++;round.answered=null;render(view)},false,true);
 }
}
const lastProfile310=roots.profile,lastGames310=roots.games;
roots.profile=function(...args){
 const ret=lastProfile310(...args),a=app.querySelector('article');if(!a)return ret;
 const card=make271('section',null,null,'profileRank310');
 const row=make271('div',null,card,'profileRankRow310');avatarMark310(row,avatar310());rankSummary310(row);
 button271(card,'profileAvatar310',t('Change avatar','Иваз кардани аватар','Сменить аватар'),openAvatars310);
 const h=a.querySelector('h2');if(h)h.after(card);else a.prepend(card);
 return ret;
};
roots.games=function(...args){
 const ret=lastGames310(...args),a=app.querySelector('article');if(!a)return ret;
 const b=button271(a,'openBonus310','🎁 '+t('Bonus games','Бозиҳои иловагӣ','Бонусные игры')+' · '+bonusGames310.filter(g=>whole271(s.xp)>=g[1]).length+'/'+bonusGames310.length,openBonus310,false,true);
 return ret;
};
