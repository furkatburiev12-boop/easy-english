// Revision 266: audio-first listening comprehension using verified installed recordings.
var listeningLevel266=0, listeningSession266=null;
const listeningBounds266=[0,12,32,52,72,92],listeningLevels266=['A1','A2','B1','B2','C1'];
function listeningEl266(id){return document.getElementById(id)}
function listeningBest266(i){
 const value=s.listeningBest266&&s.listeningBest266[i];
 return Number.isInteger(value)&&value>=0&&value<=readingBank253[i].questions.length+listeningCloze266[i].length?value:0;
}
function listeningMenu266(initial){
 if(Number.isInteger(initial)&&initial>=0&&initial<5)listeningLevel266=initial;
 show('<article id="listeningMenu266"><h2 id="listenMenuTitle266"></h2><p id="listenMenuHint266"></p><label id="listenLevelLabel266" for="listenLevel266"></label><select id="listenLevel266"></select><div id="listenTopics266"></div></article>');
 const el=listeningEl266;
 el('listenMenuTitle266').textContent='🎧 '+t('Listening comprehension','Фаҳмиши шунавоӣ','Понимание на слух');
 el('listenMenuHint266').textContent=t('Choose a topic, listen to the recording, and answer without reading the text.','Мавзӯъро интихоб кунед, сабтро гӯш кунед ва бе хондани матн ҷавоб диҳед.','Выберите тему, прослушайте запись и ответьте, не читая текст.');
 el('listenLevelLabel266').textContent=t('Level','Сатҳ','Уровень');
 const select=el('listenLevel266'),list=el('listenTopics266');
 for(let n=0;n<5;n++){const option=document.createElement('option');option.value=n;option.textContent=listeningLevels266[n];select.append(option)}
 select.value=listeningLevel266;
 function topics(){
  list.replaceChildren();
  for(let i=listeningBounds266[listeningLevel266];i<listeningBounds266[listeningLevel266+1];i++){
   const btn=document.createElement('button');btn.type='button';btn.dataset.topic=i;btn.className='listenTopic266';
   const title=document.createElement('strong');title.textContent=units[i].name[s.lang]||units[i].name[0];
   const info=document.createElement('small'),total=readingBank253[i].questions.length+listeningCloze266[i].length,best=listeningBest266(i);
   info.textContent=total+' '+t('questions','савол','вопросов')+(best?' · '+t('Best','Беҳтарин','Лучший результат')+' '+best+'/'+total:'');
   btn.append(title,info);btn.onclick=()=>listeningRound266(i);list.append(btn);
  }
 }
 select.onchange=()=>{listeningLevel266=Number(select.value);topics()};topics();
}
function listeningClock266(sec){
 sec=Math.max(0,Math.floor(Number(sec)||0));return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
}
function listeningStatus266(session){
 if(listeningSession266!==session)return;
 const el=listeningEl266,listen=el('listenPlay266'),stop=el('listenStop266'),message=el('listenStatus266'),seek=el('listenSeek266'),clock=el('listenClock266');
 if(!listen||!stop||!message||!seek||!clock)return;
 listen.disabled=session.loading||!!session.player;
 listen.textContent=session.loading?t('Preparing…','Омодасозӣ…','Подготовка…'):session.player?t('Playing…','Садо фаъол аст…','Воспроизведение…'):'🔊 '+t('Listen','Гӯш кунед','Прослушать');
 stop.disabled=!session.loading&&!session.player;
 stop.textContent=t('Stop audio','Қатъи садо','Остановить звук');
 seek.disabled=!session.player||!session.duration;
 seek.max=session.duration||1;seek.value=session.player?Math.min(session.duration,Number(session.player.currentTime)||0):0;
 clock.textContent=listeningClock266(seek.value)+' / '+listeningClock266(session.duration);
 message.textContent=session.loading?t('Preparing offline recording…','Сабти офлайн омода мешавад…','Подготовка офлайн-записи…'):session.message==='error'?t('Offline recording unavailable. Tap Listen to try again.','Сабти офлайн дастнорас аст. Барои кӯшиши дигар гӯшкуниро пахш кунед.','Офлайн-запись недоступна. Нажмите «Прослушать» ещё раз.'):session.message==='stopped'?t('Audio stopped.','Садо қатъ шуд.','Аудио остановлено.'):session.message==='finished'?t('Recording finished.','Сабт ба анҷом расид.','Запись завершена.'):session.player?t('Listen carefully.','Бодиққат гӯш кунед.','Слушайте внимательно.'):session.url?t('Ready to listen offline.','Барои гӯшкунии офлайн омода аст.','Готово к прослушиванию офлайн.'):'';
 const start=el('listenStart266');if(start)start.disabled=!session.heard;
}
function listeningStop266(session,discard=false,message=''){
 if(!session)return;
 session.epoch++;
 const a=session.player;session.player=null;
 if(a){a.onplaying=a.ontimeupdate=a.onseeked=a.onended=a.onerror=null;try{a.pause();a.removeAttribute('src');a.load()}catch(e){}}
 if(session.loading){session.loading=false;if(session.controller)try{session.controller.abort()}catch(e){}session.controller=null}
 if(discard&&session.url){try{URL.revokeObjectURL(session.url)}catch(e){}session.url=null;session.duration=0}
 session.message=message;listeningStatus266(session);
}
function listeningPrepare266(session){
 if(listeningSession266!==session||session.url||session.loading||document.hidden)return;
 const gender=s.voice203==='male'?'male':'female';
 const seq=a1ReadSequence253[session.entry.passage.trim().toLowerCase()];
 const urls=seq&&seq.map(k=>packAudio236[gender][k]);
 if(!urls||!urls.length||urls.some(url=>!url)){session.message='error';listeningStatus266(session);return}
 session.loading=true;session.message='';const token=++session.epoch,controller=new AbortController();session.controller=controller;
 listeningStatus266(session);
 const current=()=>listeningSession266===session&&session.epoch===token&&!document.hidden;
 (async()=>{
  try{
   const parts=[];let frames=0;
   for(const url of urls){
    if(!current())return;
    const response=await fetch(url,{signal:controller.signal});if(!response.ok)throw Error('Missing offline recording');
    const data=new Uint8Array(await response.arrayBuffer());
    if(data.length<1000||data.length>80000||data.length%144)throw Error('Invalid recording length');
    for(let j=0;j<data.length;j+=144)if(data[j]!==255||data[j+1]!==243||data[j+2]!==100)throw Error('Invalid recording frame');
    if(!current())return;parts.push(data);frames+=data.length/144;
   }
   if(!current())return;
   session.url=URL.createObjectURL(new Blob(parts,{type:'audio/mpeg'}));session.duration=frames*576/24000;session.loading=false;session.controller=null;listeningStatus266(session);
  }catch(e){if(current()){session.loading=false;session.controller=null;session.message='error';listeningStatus266(session)}}
 })();
}
function listeningPlay266(session){
 if(listeningSession266!==session||session.player||document.hidden)return;
 if(!session.url){listeningPrepare266(session);return}
 if(typeof stopVoiceSample233==='function')stopVoiceSample233();
 const token=++session.epoch;
 try{
  const a=new Audio(session.url);a.playbackRate=s.slow203?0.88:1;session.player=a;session.message='';listeningStatus266(session);
  const current=()=>listeningSession266===session&&session.player===a&&session.epoch===token;
  const started=()=>{if(current()){session.heard=true;listeningStatus266(session)}};
  const failed=()=>{if(current())listeningStop266(session,false,'error')};
  a.onplaying=started;
  a.ontimeupdate=a.onseeked=()=>{if(current())listeningStatus266(session)};
  a.onended=()=>{if(current()){session.heard=true;listeningStop266(session,false,'finished')}};
  a.onerror=failed;
  const p=a.play();if(p&&typeof p.then==='function')p.then(started,failed);else started();
 }catch(e){if(listeningSession266===session&&session.epoch===token)listeningStop266(session,false,'error')}
}
const listeningShow266=show;
show=function(h){
 if(listeningSession266&&!String(h).includes('id="listening266"')){
  const old=listeningSession266;listeningSession266=null;listeningStop266(old,true);
 }
 return listeningShow266(h);
};
function listeningBackground266(){if(listeningSession266)listeningStop266(listeningSession266,false,'stopped')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)listeningBackground266()});
window.addEventListener('blur',listeningBackground266);
window.addEventListener('pagehide',listeningBackground266);
document.addEventListener('freeze',listeningBackground266);
function listeningRound266(i){
 const entry=readingBank253[i];if(!entry||!listeningCloze266[i])return listeningMenu266();
 if(listeningSession266)listeningStop266(listeningSession266,true);
 const questions=[...entry.questions,...listeningCloze266[i]],session={i,entry,questions,answers:[],pos:0,correct:0,locked:false,finished:false,heard:false,player:null,url:null,duration:0,controller:null,epoch:0,loading:false,message:''};
 listeningSession266=session;
 const el=listeningEl266,active=()=>listeningSession266===session;
 const set=(id,text)=>{el(id).textContent=text};
 const heading='<h2 id="listenTitle266"></h2>';
 const controls='<div class="listenControls266"><div class="listenButtons266"><button type="button" id="listenPlay266"></button><button type="button" id="listenStop266"></button></div><label class="listenSeekRow266"><input id="listenSeek266" type="range" min="0" max="1" step="0.1" value="0"><span id="listenClock266"></span></label><p id="listenStatus266" role="status" aria-live="polite"></p></div>';
 function header(){
  set('listenTitle266',(units[i].name[s.lang]||units[i].name[0])+' · '+listeningLevels266[lev206(i)]);
 }
 function wireAudio(){
  el('listenPlay266').onclick=()=>{if(active())listeningPlay266(session)};
  el('listenStop266').onclick=()=>{if(active())listeningStop266(session,false,'stopped')};
  el('listenSeek266').setAttribute('aria-label',t('Recording position','Мавқеи сабт','Позиция записи'));
  el('listenSeek266').oninput=()=>{if(active()&&session.player&&session.duration){try{session.player.currentTime=Math.min(session.duration-0.01,Number(el('listenSeek266').value))}catch(e){}}};
  listeningStatus266(session);
  if(!session.url&&!session.loading&&!session.message)listeningPrepare266(session);
 }
 function intro(){
  show('<article id="listening266">'+heading+'<p id="listenHint266"></p>'+controls+'<button id="listenStart266" type="button" class="listenPrimary266" disabled></button></article>');
  header();set('listenHint266',t('Listen to the recording first. The text will be available after the test.','Аввал сабтро гӯш кунед. Матн пас аз санҷиш дастрас мешавад.','Сначала прослушайте запись. Текст будет доступен после теста.'));
  set('listenStart266',t('Start questions','Ба саволҳо гузаред','Начать вопросы')+' · '+questions.length);
  el('listenStart266').onclick=()=>{if(active()&&session.heard){listeningStop266(session);draw()}};
  wireAudio();
 }
 function normalize(answer){return String(answer).normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").trim().replace(/[.,!?;:]+$/g,'').trim().replace(/\s+/g,' ')}
 function draw(){
  if(!active()||session.finished)return;
  const pos=session.pos,q=questions[pos];session.locked=false;
  show('<article id="listening266">'+heading+'<p id="listenCount266"></p><progress id="listenProgress266"></progress>'+controls+'<p id="listenKind266"></p><h3 id="listenQuestion266"></h3><div id="listenAnswers266"></div><p id="listenFeedback266" role="status" aria-live="polite"></p><button id="listenNext266" class="listenPrimary266" type="button" hidden></button></article>');
  header();wireAudio();
  set('listenCount266',t('Question','Савол','Вопрос')+' '+(pos+1)+' / '+questions.length);
  el('listenProgress266').max=questions.length;el('listenProgress266').value=pos;
  el('listenProgress266').setAttribute('aria-label',t('Progress','Пешрафт','Прогресс'));
  set('listenKind266',q.kind==='cloze'?t('Complete the missing words you hear','Калимаҳои шунидаи норасидаро нависед','Впишите пропущенные слова на слух'):q.kind==='truefalse'?t('True or false?','Дуруст ё нодуруст?','Верно или неверно?'):q.kind==='word'?t('Vocabulary in context','Калима дар матн','Слово в контексте'):t('Choose one answer','Як ҷавобро интихоб кунед','Выберите один ответ'));
  set('listenQuestion266',q.prompt);
  const next=el('listenNext266'),answers=el('listenAnswers266');
  next.textContent=pos+1===questions.length?t('See result','Натиҷаро бинед','Посмотреть результат'):t('Next','Баъдӣ','Далее');
  next.onclick=()=>{if(!active()||!session.locked||session.pos!==pos)return;listeningStop266(session);session.pos++;if(session.pos===questions.length)result();else draw()};
  function mark(value,selected){
   if(!active()||session.pos!==pos||session.locked||!String(value).trim())return;
   session.locked=true;
   const ok=q.kind==='cloze'?normalize(value)===normalize(q.answer):value===q.answer;
   session.answers.push({q,value,ok});if(ok)session.correct++;
   listeningStop266(session);fx(ok?'right':'wrong');
   for(const b of answers.querySelectorAll('button,input')){b.disabled=true;if(q.kind!=='cloze'&&b.textContent===q.answer)b.classList.add('listenCorrect266');else if(b===selected&&!ok)b.classList.add('listenWrong266')}
   set('listenFeedback266',(ok?'✓ '+t('Correct!','Дуруст!','Верно!'):'✕ '+t('Correct answer:','Ҷавоби дуруст:','Правильный ответ:')+' '+q.answer)+'. '+q.why);
   el('listenFeedback266').className=ok?'listenGoodText266':'listenBadText266';
   el('listenProgress266').value=pos+1;next.hidden=false;
   requestAnimationFrame(()=>{if(active()&&session.pos===pos){try{next.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}});
  }
  if(q.kind==='cloze'){
   const form=document.createElement('form'),input=document.createElement('input'),submit=document.createElement('button');
   input.type='text';input.id='listenInput266';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.placeholder=t('Type the missing words','Калимаҳои норасидаро нависед','Введите пропущенные слова');
   input.setAttribute('aria-label',input.placeholder);input.required=true;
   submit.type='submit';submit.textContent=t('Check answer','Ҷавобро санҷед','Проверить ответ');
   form.onsubmit=e=>{e.preventDefault();mark(input.value,submit)};form.append(input,submit);answers.append(form);
  }else{
   for(const option of shuffle(q.options)){const b=document.createElement('button');b.type='button';b.textContent=option;b.onclick=()=>mark(option,b);answers.append(b)}
  }
 }
 function result(){
  if(!active()||session.finished)return;
  session.finished=true;listeningStop266(session,true);
  const best=listeningBest266(i),gain=Math.max(0,session.correct-best);
  if(!s.listeningBest266||typeof s.listeningBest266!=='object'||Array.isArray(s.listeningBest266))s.listeningBest266={};
  s.listeningBest266[i]=Math.max(best,session.correct);
  if(gain)earn(gain);else save();
  show('<article id="listening266">'+heading+'<h3 id="listenResult266"></h3><div class="listenScore266" id="listenScore266"></div><progress id="listenFinalProgress266"></progress><p id="listenMistakes266"></p><p id="listenReward266"></p><button id="listenRetry266" class="listenPrimary266" type="button"></button><button id="listenMenuReturn266" type="button"></button><details id="listenReview266"><summary id="listenReviewLabel266"></summary><div id="listenReviewBody266"></div></details><details id="listenTranscript266"><summary id="listenTranscriptLabel266"></summary><p id="listenTranscriptBody266"></p></details></article>');
  header();set('listenResult266','✓ '+t('Listening finished!','Шунавоӣ анҷом ёфт!','Аудирование завершено!'));
  set('listenScore266',session.correct+' / '+questions.length+' · '+Math.round(session.correct*100/questions.length)+'%');
  el('listenFinalProgress266').max=questions.length;el('listenFinalProgress266').value=session.correct;
  set('listenMistakes266',t('Incorrect answers','Ҷавобҳои нодуруст','Неправильные ответы')+': '+(questions.length-session.correct));
  set('listenReward266',gain?'⭐ +'+gain+' XP':t('No new XP · Try to improve your best score.','XP-и нав нест · Натиҷаи беҳтаринатонро беҳтар кунед.','Нет новых XP · Попробуйте улучшить свой лучший результат.'));
  set('listenRetry266',t('Try again','Боз кӯшиш кунед','Попробовать снова'));el('listenRetry266').onclick=()=>{if(active())listeningRound266(i)};
  set('listenMenuReturn266',t('Choose another topic','Мавзӯи дигарро интихоб кунед','Выбрать другую тему'));el('listenMenuReturn266').onclick=()=>{if(active())listeningMenu266()};
  set('listenReviewLabel266',t('Review your answers','Ҷавобҳои худро санҷед','Просмотреть свои ответы'));
  set('listenTranscriptLabel266',t('Show transcript','Матни сабтро нишон диҳед','Показать текст записи'));set('listenTranscriptBody266',entry.passage);
  const review=el('listenReviewBody266');
  session.answers.forEach(({q,value,ok},k)=>{
   const row=document.createElement('section'),prompt=document.createElement('strong'),chosen=document.createElement('p'),correct=document.createElement('p');
   prompt.textContent=(k+1)+'. '+q.prompt;chosen.className=ok?'listenGoodText266':'listenBadText266';chosen.textContent=(ok?'✓ ':'✕ ')+t('Your answer','Ҷавоби шумо','Ваш ответ')+': '+value;
   correct.textContent=t('Correct answer','Ҷавоби дуруст','Правильный ответ')+': '+q.answer+'. '+q.why;row.append(prompt,chosen,correct);review.append(row);
  });
 }
 intro();
}
const listeningGames266=games;
games=function(...args){
 const value=listeningGames266(...args);
 const article=app.querySelector('article');if(article){
  const button=document.createElement('button');button.type='button';button.id='listeningGame266';button.textContent='🎧 '+t('Listening comprehension','Фаҳмиши шунавоӣ','Понимание на слух');
  button.onclick=()=>{listeningLevel266=Math.max(0,Math.min(4,level));listeningMenu266()};
  const previous=article.querySelector('button[onclick="begin13(0)"]');
  if(previous){previous.textContent='🔊 '+t('Word listening quiz','Шинохти калимаҳо аз рӯйи садо','Аудирование слов');previous.before(button)}else{const heading=article.querySelector('h2');if(heading)heading.after(button);else article.prepend(button)}
 }
 return value;
};
