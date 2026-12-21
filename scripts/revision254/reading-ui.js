// Reading player and quiz. Readings use one local MP3 stream, never Android TTS.
let readingSession253=null;
const previousReading253=lesson,previousShow253=show;
function readingAudioStatus254(session){
 if(readingSession253!==session)return;
 const listen=document.getElementById('readListen253'),stop=document.getElementById('readStop253'),status=document.getElementById('readAudioStatus254');
 if(!listen||!stop||!status)return;
 const track=session.track,loading=track&&track.status==='loading',playing=!!session.audio;
 listen.disabled=!!(loading||playing);
 listen.textContent=loading?t('Preparing audio…','Омодасозии садо…','Подготовка аудио…'):playing?t('Playing…','Садо фаъол аст…','Воспроизведение…'):'🔊 '+t('Listen to the text','Матнро гӯш кунед','Прослушать текст');
 stop.disabled=!loading&&!playing;
 let m=session.audioMessage;
 status.textContent=loading?t('Preparing offline recording.','Сабти офлайн омода мешавад.','Подготовка офлайн-записи.'):m==='error'?t('Audio could not be played. Tap Listen to try again.','Садо дастнорас аст. Барои кӯшиши дигар гӯшкуниро пахш кунед.','Не удалось воспроизвести аудио. Нажмите «Прослушать» ещё раз.'):m==='stopped'?t('Audio stopped.','Садо қатъ шуд.','Аудио остановлено.'):m==='finished'?t('Audio finished.','Гӯшкунӣ анҷом ёфт.','Прослушивание завершено.'):'';
}
function stopReadingAudio253(session,discard=false,message=''){
 if(!session)return;
 // Detach handlers before pausing/releasing the element. Stale callbacks never restart audio.
 session.audioEpoch++;
 const a=session.audio;session.audio=null;
 if(a){
  a.onended=a.onerror=null;
  try{a.pause();a.removeAttribute('src');a.load()}catch(e){}
 }
 const track=session.track;
 if(track&&(discard||track.status==='loading')){
  session.track=null;
  if(track.controller)try{track.controller.abort()}catch(e){}
  if(track.url)try{URL.revokeObjectURL(track.url)}catch(e){}
 }
 session.audioMessage=message;
 // There is no call to speak(), AndroidVoice.speak(), or a native voice fallback.
 readingAudioStatus254(session);
}
function prepareReadingAudio254(session,entry){
 if(readingSession253!==session||document.hidden)return;
 const gender=s.voice203==='male'?'male':'female';
 if(session.track&&session.track.gender===gender&&(session.track.status==='ready'||session.track.status==='loading')){readingAudioStatus254(session);return}
 stopReadingAudio253(session,true);
 const text=entry.passage.trim().toLowerCase(),seq=a1ReadSequence253[text];
 const urls=seq&&seq.map(k=>packAudio236[gender][k]);
 if(!urls||!urls.length||urls.some(x=>!x)){session.audioMessage='error';readingAudioStatus254(session);return}
 const track={gender,status:'loading',url:null,controller:new AbortController()};
 session.track=track;session.audioMessage='';readingAudioStatus254(session);
 const current=()=>readingSession253===session&&session.track===track&&!document.hidden;
 (async()=>{
  try{
   const chunks=[];
   // The installed clips have compatible MPEG-2 Layer III frames (24 kHz, 48 kbps),
   // no intervening ID3 tags. Concatenate the original frames in passage order.
   for(const url of urls){
    if(!current())return;
    const response=await fetch(url,{signal:track.controller.signal});
    if(!response.ok)throw Error('Offline recording unavailable');
    const part=new Uint8Array(await response.arrayBuffer());
    if(part.length<1000||part.length>80000||part.length%144!==0)throw Error('Unexpected audio frame length');
    for(let i=0;i<part.length;i+=144)if(part[i]!==255||part[i+1]!==243||part[i+2]!==100)throw Error('Unexpected audio frame format');
    if(!current())return;
    chunks.push(part);
   }
   if(!current())return;
   track.url=URL.createObjectURL(new Blob(chunks,{type:'audio/mpeg'}));track.status='ready';track.controller=null;
   readingAudioStatus254(session);
  }catch(e){
   if(!current())return;
   session.track=null;session.audioMessage='error';readingAudioStatus254(session);
  }
 })();
}
function playReadingAudio254(session,entry){
 if(readingSession253!==session||document.hidden||session.audio)return;
 const gender=s.voice203==='male'?'male':'female',track=session.track;
 if(!track||track.status!=='ready'||track.gender!==gender){prepareReadingAudio254(session,entry);return}
 // The only play() is in a real Listen-button click, after the complete track is prepared.
 // This also avoids WebView rejecting the second sentence for lack of a user gesture.
 if(player203){++speechToken203;try{player203.pause()}catch(e){}player203=null}
 if(window.speechSynthesis)try{window.speechSynthesis.cancel()}catch(e){}
 const token=++session.audioEpoch;
 let a;
 try{
  a=new Audio(track.url);a.playbackRate=s.slow203?0.88:1;session.audio=a;session.audioMessage='';readingAudioStatus254(session);
  const current=()=>readingSession253===session&&session.audio===a&&session.audioEpoch===token;
  const failed=()=>{if(current())stopReadingAudio253(session,false,'error')};
  a.onended=()=>{if(current())stopReadingAudio253(session,false,'finished')};
  a.onerror=failed;
  const p=a.play();if(p&&typeof p.catch==='function')p.catch(failed);
 }catch(e){if(readingSession253===session&&session.audioEpoch===token)stopReadingAudio253(session,false,'error')}
}
show=function(h){
 if(readingSession253&&!String(h).includes('id="reading253"')){
  const session=readingSession253;readingSession253=null;stopReadingAudio253(session,true);
 }
 return previousShow253(h);
};
// Android WebView reports visibility/focus changes when backgrounded. Never resume automatically.
function readingBackground254(){if(readingSession253)stopReadingAudio253(readingSession253,false,'stopped')}
document.addEventListener('visibilitychange',()=>{if(document.hidden)readingBackground254()});
window.addEventListener('pagehide',readingBackground254);
window.addEventListener('blur',readingBackground254);
document.addEventListener('freeze',readingBackground254);
lesson=function(i,j){
 const entry=readingBank253[i];
 if(j!==4||!entry)return previousReading253(i,j);
 if(readingSession253)stopReadingAudio253(readingSession253,true);
 const session={i,step:0,correct:0,locked:false,track:null,audio:null,audioEpoch:0,audioMessage:'',finished:false};
 readingSession253=session;
 const qs=entry.questions,u=units[i],el=id=>document.getElementById(id),isCurrent=()=>readingSession253===session;
 const text=(id,value)=>{el(id).textContent=value};
 function init(){
  text('readTitle253',u.name[s.lang]||u.name[0]);
  el('readBack253').textContent=t('Back','Бозгашт','Назад');
  el('readBack253').onclick=()=>{if(isCurrent())home()};
 }
 function controls(){
  const listen=el('readListen253'),stop=el('readStop253');
  stop.textContent=t('Stop audio','Қатъи садо','Остановить звук');
  listen.onclick=()=>{if(isCurrent())playReadingAudio254(session,entry)};
  stop.onclick=()=>{if(isCurrent())stopReadingAudio253(session,false,'stopped')};
  readingAudioStatus254(session);
  if(!session.track&&!session.audioMessage)prepareReadingAudio254(session,entry);
 }
 const audioControls='<div class="readingAudio253"><button id="readListen253" type="button"></button><button id="readStop253" type="button"></button></div><p id="readAudioStatus254" class="readingHint253 readingAudioStatus254" role="status" aria-live="polite"></p>';
 function introduction(){
  show('<article id="reading253"><h2 id="readTitle253"></h2><p id="readHint253" class="readingHint253"></p><p id="readText253" class="readingText253"></p>'+audioControls+'<button id="readStart253" class="readingPrimary253" type="button"></button><button id="readBack253" type="button"></button></article>');
  init();controls();text('readHint253',t('Read the text, then answer the questions.','Матнро хонед, сипас ба саволҳо ҷавоб диҳед.','Прочитайте текст, затем ответьте на вопросы.'));
  text('readText253',entry.passage);
  text('readStart253',t('Start questions','Ба саволҳо гузаред','Начать вопросы')+' · '+qs.length);
  el('readStart253').onclick=()=>{if(isCurrent()){stopReadingAudio253(session);draw()}};
 }
 function draw(){
  if(!isCurrent()||session.finished)return;
  const pos=session.step,q=qs[pos];session.locked=false;
  show('<article id="reading253"><h2 id="readTitle253"></h2><p id="readCount253" class="readingHint253"></p><progress id="readProgress253"></progress><details id="readDetails254" class="readingReview253"><summary id="readReview253"></summary><p id="readText253" class="readingText253"></p>'+audioControls+'</details><p id="readKind253" class="readingHint253"></p><h3 id="readQuestion253" tabindex="-1"></h3><div id="readOptions253"></div><p id="readFeedback253" role="status" aria-live="polite"></p><button id="readNext253" class="readingPrimary253" type="button" hidden></button><button id="readBack253" type="button"></button></article>');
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
    session.locked=true;const ok=option===q.answer;
    if(ok)session.correct++;fx(ok?'right':'wrong');
    // Each question counts exactly once, even if the answer is wrong.
    for(const other of el('readOptions253').querySelectorAll('button')){
     other.disabled=true;
     if(other.textContent===q.answer)other.classList.add('readingCorrect253');
     else if(other===b)other.classList.add('readingWrong253');
    }
    text('readFeedback253',ok?'✓ '+t('Correct!','Дуруст!','Верно!')+' '+q.why:'✕ '+t('Incorrect. Correct answer:','Нодуруст. Ҷавоби дуруст:','Неверно. Правильный ответ:')+' '+q.answer+'. '+q.why);
    stopReadingAudio253(session);
    el('readDetails254').open=false;
    el('readProgress253').value=pos+1;next.hidden=false;
    // Do not make learners hunt for Next below the opened passage or feedback.
    if(typeof next.scrollIntoView==='function')next.scrollIntoView({block:'nearest',behavior:'auto'});
   };
   el('readOptions253').append(b);
  }
 }
 function result(){
  if(!isCurrent())return;
  stopReadingAudio253(session,true);
  show('<article id="reading253"><h2 id="readTitle253"></h2><h3 id="readResult253"></h3><progress id="readCompleteProgress253"></progress><p id="readScore253"></p><p id="readMistakes254"></p><p id="readReward253"></p><button id="readFinish253" class="readingPrimary253" type="button"></button><button id="readBack253" type="button"></button></article>');
  init();text('readResult253','✓ '+t('Reading finished!','Хониш ба анҷом расид!','Чтение завершено!'));
  el('readCompleteProgress253').max=qs.length;el('readCompleteProgress253').value=qs.length;
  text('readScore253',t('Correct answers','Ҷавобҳои дуруст','Правильные ответы')+': '+session.correct+' / '+qs.length+' · '+Math.round(session.correct*100/qs.length)+'%');
  text('readMistakes254',t('Incorrect answers','Ҷавобҳои нодуруст','Неправильные ответы')+': '+(qs.length-session.correct));
  text('readReward253',s.done.includes(i+'-4')?t('Lesson already completed','Дарс қаблан анҷом ёфтааст','Урок уже завершён'):t('Complete to collect your lesson XP.','Барои гирифтани XP дарсро анҷом диҳед.','Завершите урок, чтобы получить XP.'));
  text('readFinish253',t('Complete','Анҷом','Завершить'));
  el('readFinish253').onclick=()=>{if(!isCurrent()||session.finished)return;session.finished=true;el('readFinish253').disabled=true;stopReadingAudio253(session,true);complete(i,4)};
 }
 introduction();
};
