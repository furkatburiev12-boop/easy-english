// Reusable reading exercise. Only topics in readingBank253 use this screen.
let readingSession253=null;
const previousReading253=lesson,previousShow253=show;
function stopReadingAudio253(session){
 if(session&&session.audioToken===speechToken203){
  ++speechToken203;
  if(player203){try{player203.pause()}catch(e){}player203=null}
  if(window.speechSynthesis)try{window.speechSynthesis.cancel()}catch(e){}
 }
 if(session)session.audioToken=null;
}
show=function(h){
 if(readingSession253&&!String(h).includes('id="reading253"')){
  stopReadingAudio253(readingSession253);
  readingSession253=null;
 }
 return previousShow253(h);
};
lesson=function(i,j){
 const entry=readingBank253[i];
 if(j!==4||!entry)return previousReading253(i,j);
 if(readingSession253)stopReadingAudio253(readingSession253);
 const session={i,step:0,first:0,locked:false,wrong:false,audioToken:null,finished:false};
 readingSession253=session;
 const qs=entry.questions,u=units[i];
 const el=id=>document.getElementById(id);
 const isCurrent=()=>readingSession253===session;
 const text=(id,value)=>{el(id).textContent=value};
 function init(){
  text('readTitle253',u.name[s.lang]||u.name[0]);
  el('readBack253').textContent=t('Back','Бозгашт','Назад');
  el('readBack253').onclick=()=>{if(isCurrent())home()};
 }
 function controls(){
  const listen=el('readListen253'),stop=el('readStop253');
  listen.textContent='🔊 '+t('Listen to the text','Матнро гӯш кунед','Прослушать текст');
  stop.textContent=t('Stop audio','Қатъи садо','Остановить звук');
  listen.onclick=()=>{if(!isCurrent())return;stopReadingAudio253(session);speak(entry.passage);session.audioToken=speechToken203};
  stop.onclick=()=>{if(isCurrent())stopReadingAudio253(session)};
 }
 function introduction(){
  show('<article id="reading253"><h2 id="readTitle253"></h2><p id="readHint253" class="readingHint253"></p><p id="readText253" class="readingText253"></p><div class="readingAudio253"><button id="readListen253" type="button"></button><button id="readStop253" type="button"></button></div><button id="readStart253" class="readingPrimary253" type="button"></button><button id="readBack253" type="button"></button></article>');
  init();controls();text('readHint253',t('Read the text, then answer the questions.','Матнро хонед, сипас ба саволҳо ҷавоб диҳед.','Прочитайте текст, затем ответьте на вопросы.'));
  text('readText253',entry.passage);
  text('readStart253',t('Start questions','Ба саволҳо гузаред','Начать вопросы')+' · '+qs.length);
  el('readStart253').onclick=()=>{if(isCurrent()){stopReadingAudio253(session);draw()}};
 }
 function draw(){
  if(!isCurrent()||session.finished)return;
  const pos=session.step,q=qs[pos];
  session.locked=false;session.wrong=false;
  show('<article id="reading253"><h2 id="readTitle253"></h2><p id="readCount253" class="readingHint253"></p><progress id="readProgress253" aria-label="Progress"></progress><details class="readingReview253"><summary id="readReview253"></summary><p id="readText253" class="readingText253"></p><div class="readingAudio253"><button id="readListen253" type="button"></button><button id="readStop253" type="button"></button></div></details><p id="readKind253" class="readingHint253"></p><h3 id="readQuestion253" tabindex="-1"></h3><div id="readOptions253"></div><p id="readFeedback253" role="status" aria-live="polite"></p><button id="readNext253" class="readingPrimary253" type="button" hidden></button><button id="readBack253" type="button"></button></article>');
  init();controls();
  text('readCount253',t('Question','Савол','Вопрос')+' '+(pos+1)+' / '+qs.length);
  el('readProgress253').max=qs.length;el('readProgress253').value=pos;
  el('readProgress253').setAttribute('aria-label',t('Progress','Пешрафт','Прогресс'));
  text('readReview253',t('Read the text again','Матнро боз хонед','Прочитать текст ещё раз'));
  text('readText253',entry.passage);
  text('readKind253',q.kind==='truefalse'?t('True or false?','Дуруст ё нодуруст?','Верно или неверно?'):q.kind==='word'?t('Vocabulary in context','Калима дар матн','Слово в контексте'):t('Choose one answer','Як ҷавобро интихоб кунед','Выберите один ответ'));
  text('readQuestion253',q.prompt);
  const next=el('readNext253');
  next.textContent=pos+1===qs.length?t('See result','Натиҷаро бинед','Посмотреть результат'):t('Next','Баъдӣ','Далее');
  next.onclick=()=>{if(!isCurrent()||!session.locked||session.step!==pos)return;stopReadingAudio253(session);session.step++;if(session.step===qs.length)result();else draw()};
  for(const option of shuffle(q.options)){
   const b=document.createElement('button');b.type='button';b.textContent=option;
   b.onclick=()=>{
    if(!isCurrent()||session.step!==pos||session.locked||b.disabled)return;
    const feedback=el('readFeedback253');
    if(option!==q.answer){
     session.wrong=true;b.disabled=true;b.classList.add('readingWrong253');
     fx('wrong');feedback.textContent='✕ '+t('Try again','Боз кӯшиш кунед','Попробуйте снова');
     return;
    }
    if(!session.wrong)session.first++;
    session.locked=true;fx('right');
    b.classList.add('readingCorrect253');
    for(const other of el('readOptions253').querySelectorAll('button'))other.disabled=true;
    feedback.textContent='✓ '+t('Correct!','Дуруст!','Верно!')+' '+q.why;
    el('readProgress253').value=pos+1;next.hidden=false;
   };
   el('readOptions253').append(b);
  }
 }
 function result(){
  if(!isCurrent())return;
  stopReadingAudio253(session);
  show('<article id="reading253"><h2 id="readTitle253"></h2><h3 id="readResult253"></h3><progress id="readCompleteProgress253"></progress><p id="readScore253"></p><p id="readReward253"></p><button id="readFinish253" class="readingPrimary253" type="button"></button><button id="readBack253" type="button"></button></article>');
  init();text('readResult253','✓ '+t('Reading finished!','Хониш ба анҷом расид!','Чтение завершено!'));
  el('readCompleteProgress253').max=qs.length;el('readCompleteProgress253').value=qs.length;
  text('readScore253',t('Correct on first try','Дуруст дар кӯшиши аввал','Верно с первой попытки')+': '+session.first+' / '+qs.length);
  text('readReward253',s.done.includes(i+'-4')?t('Lesson already completed','Дарс қаблан анҷом ёфтааст','Урок уже завершён'):t('Complete to collect your lesson XP.','Барои гирифтани XP дарсро анҷом диҳед.','Завершите урок, чтобы получить XP.'));
  text('readFinish253',t('Complete','Анҷом','Завершить'));
  el('readFinish253').onclick=()=>{if(!isCurrent()||session.finished)return;session.finished=true;el('readFinish253').disabled=true;stopReadingAudio253(session);complete(i,4)};
 }
 introduction();
};
