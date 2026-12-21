// Inside revision 259's navigation controller, so the same Back and slide
// transitions apply to the new screens. Review never consumes hearts or grants XP.
const reviewNames273=()=>({
 all:t('All mistakes','Ҳамаи хатоҳо','Все ошибки'),
 vocabulary:t('Vocabulary','Луғат','Словарь'),grammar:t('Grammar','Грамматика','Грамматика'),
 reading:t('Reading','Хониш','Чтение'),listening:t('Listening','Шунавоӣ','Аудирование'),
 sentence:t('Sentence building','Ҷумласозӣ','Составление предложений')
});
const reviewIcons273={vocabulary:'📚',grammar:'📝',reading:'📖',listening:'🎧',sentence:'🧩'};
let filter273='all';
function node273(tag,text,parent,cls){
 const e=document.createElement(tag);if(text!==null)e.textContent=text;if(cls)e.className=cls;if(parent)parent.append(e);return e;
}
function button273(parent,id,text,click,cls){
 const b=node273('button',text,parent,cls);b.type='button';if(id)b.id=id;b.onclick=click;return b;
}
function reviewDashboard273(){
 const r=reviewState273(),names=reviewNames273();
 show('<article id="reviewDashboard273" class="reviewPage273"></article>');
 const a=document.getElementById('reviewDashboard273');
 node273('h2','↻ '+t('Review mistakes','Такрори хатоҳо','Работа над ошибками'),a);
 const summary=node273('section',null,a,'reviewStats273');
 for(const [value,label] of [[r.items.length,t('To review','Барои такрор','К повторению')],[r.corrected,t('Corrected','Ислоҳшуда','Исправлено')]]){
  const metric=node273('div',null,summary);node273('strong',String(value),metric);node273('small',label,metric);
 }
 node273('p',t('Practise your incorrect answers again. Correct answers are removed from the list. No hearts are lost.','Ҷавобҳои нодурустро боз машқ кунед. Ҷавобҳои дуруст аз рӯйхат хориҷ мешаванд. Дилҳо кам намешаванд.','Повторите неверные ответы. Исправленные задания удаляются из списка. Сердца не тратятся.'),a,'reviewHint273');
 const list=node273('div',null,a,'reviewCategories273');
 for(const category of ['all',...reviewKinds273]){
  const count=r.items.filter(q=>category==='all'||q.category===category).length;
  const b=button273(list,null,'',()=>{filter273=category;reviewDashboard273()},'reviewCategory273');
  b.dataset.category=category;b.setAttribute('aria-pressed',String(filter273===category));
  node273('span',(reviewIcons273[category]||'↻')+' '+names[category],b);node273('strong',String(count),b);
 }
 const pending=r.items.filter(q=>filter273==='all'||q.category===filter273);
 const start=button273(a,'startReview273',t('Start review','Оғози такрор','Начать повторение')+' · '+Math.min(10,pending.length),()=>openReviewRound273(filter273),'reviewPrimary273');start.disabled=!pending.length;
 if(!pending.length)node273('p','✓ '+t('No mistakes to review here.','Дар ин ҷо хатое барои такрор нест.','Здесь нет ошибок для повторения.'),a,'reviewEmpty273');
}
function reviewPrompt273(item){
 const labels={
 'Listen and type':t('Listen and type','Гӯш кунед ва нависед','Послушайте и напишите'),
 'Listen and choose the word':t('Listen and choose the word','Гӯш кунед ва калимаро интихоб кунед','Послушайте и выберите слово'),
 'Listen and type the sentence':t('Listen and type the sentence','Гӯш кунед ва ҷумларо нависед','Послушайте и напишите предложение'),
 'Put the words in order':t('Put the words in order','Калимаҳоро бо тартиби дуруст ҷойгир кунед','Расположите слова в правильном порядке'),
 'Choose the correct sentence':t('Choose the correct sentence','Ҷумлаи дурустро интихоб кунед','Выберите правильное предложение')
 };return labels[item.prompt]||item.prompt
}
function openReviewRound273(category){
 const items=reviewState273().items.filter(q=>category==='all'||q.category===category).slice(0,10);
 if(!items.length)return reviewDashboard273();
 const session={items,pos:0,correct:0,locked:false,category};
 return enter('reviewRound273',()=>drawReview273(session),[],'profile');
}
function stopReviewSound273(){
 stopAudio();
 if(listeningSession266){const previous=listeningSession266;listeningSession266=null;listeningStop266(previous,true)}
}
function drawReview273(session){
 stopReviewSound273();
 const item=session.items[session.pos];
 if(!item){
  show('<article id="reviewResult273" class="reviewPage273"></article>');
  const a=document.getElementById('reviewResult273');
  node273('h2',t('Review complete!','Такрор анҷом ёфт!','Повторение завершено!'),a);
  const metric=node273('div',session.correct+' / '+session.items.length,a,'reviewResultMetric273');
  node273('p',session.correct+' '+t('mistakes corrected','хато ислоҳ шуд','ошибок исправлено'),a);
  node273('p',reviewState273().items.length+' '+t('mistakes still to review','хато барои такрор боқӣ монд','ошибок осталось повторить'),a,'reviewHint273');
  button273(a,'reviewDone273',t('Back to mistakes','Бозгашт ба хатоҳо','К списку ошибок'),()=>review(),'reviewPrimary273');
  return;
 }
 session.locked=false;
 const position=session.pos;
 const hasRecording=Number.isInteger(item.audioUnit)&&!!readingBank253[item.audioUnit];
 show('<article id="'+(hasRecording?'listening266':'reviewRound273')+'" class="reviewPage273"><div id="reviewCard273"></div></article>');
 const a=document.getElementById('reviewCard273');
 node273('h2',reviewIcons273[item.category]+' '+reviewNames273()[item.category],a);
 const count=node273('p',t('Question','Савол','Вопрос')+' '+(position+1)+' / '+session.items.length,a,'reviewHint273');
 const progress=node273('progress',null,a);progress.max=session.items.length;progress.value=position;
 progress.setAttribute('aria-label',t('Progress','Пешрафт','Прогресс'));
 if(Number.isInteger(item.unit)&&units[item.unit])node273('small',['A1','A2','B1','B2','C1'][lev206(item.unit)]+' · '+(units[item.unit].name[s.lang]||units[item.unit].name[0]),a,'reviewHint273');
 if(item.passage){
  const d=node273('details',null,a,'reviewPassage273');d.open=true;node273('summary',t('Reading passage','Матни хониш','Текст для чтения'),d);node273('p',item.passage,d);
 }
 if(hasRecording){
  const e={entry:readingBank253[item.audioUnit],player:null,url:null,duration:0,controller:null,epoch:0,loading:false,message:'',heard:false};
  listeningSession266=e;
  const controls=node273('section',null,a,'reviewAudio273');
  button273(controls,'listenPlay266','🔊 '+t('Listen','Гӯш кунед','Прослушать'),()=>listeningPlay266(e));
  button273(controls,'listenStop266',t('Stop audio','Қатъи садо','Остановить звук'),()=>listeningStop266(e,false,'stopped'));
  const seek=node273('input',null,controls);seek.id='listenSeek266';seek.type='range';seek.min=0;seek.max=1;seek.step=.1;seek.setAttribute('aria-label',t('Recording position','Мавқеи сабт','Позиция записи'));seek.oninput=()=>{if(e.player)e.player.currentTime=Math.min(e.duration-.01,Number(seek.value))};
  node273('span','',controls).id='listenClock266';node273('p','',controls,'reviewHint273').id='listenStatus266';
  listeningStatus266(e);listeningPrepare266(e);
  const details=node273('details',null,a,'reviewPassage273');node273('summary',t('Show transcript','Матни сабтро нишон диҳед','Показать расшифровку'),details);node273('p',e.entry.passage,details);
 }else if(item.audio){
  const controls=node273('div',null,a,'reviewAudio273');
  button273(controls,'reviewListen273','🔊 '+t('Listen','Гӯш кунед','Прослушать'),()=>speak(item.audio));
  button273(controls,'reviewStop273',t('Stop audio','Қатъи садо','Остановить звук'),stopAudio);
 }
 node273('h3',reviewPrompt273(item),a,'reviewPrompt273');
 const answers=node273('div',null,a,'reviewAnswers273');answers.id='reviewAnswers273';
 const feedback=node273('div',null,a,'reviewFeedback273');feedback.id='reviewFeedback273';feedback.hidden=true;feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');
 const next=button273(a,'nextReview273',position+1===session.items.length?t('See result','Натиҷаро бинед','Посмотреть результат'):t('Next','Баъдӣ','Далее'),()=>{
  if(session.locked&&session.pos===position){session.pos++;drawReview273(session)}
 },'reviewPrimary273');next.hidden=true;
 function mark(value,chosen){
  if(!a.isConnected||session.pos!==position||session.locked||!String(value).trim())return;
  session.locked=true;
  const normalize=v=>reviewNormalize273(v,item.normalization);
  const ok=[item.answer,...(item.alternates||[])].some(v=>normalize(v)===normalize(value));
  if(ok){session.correct++;correctMistake273(item)}
  if(hasRecording&&listeningSession266)listeningStop266(listeningSession266);
  else stopAudio();
  fx(ok?'right':'wrong');
  for(const b of answers.querySelectorAll('button,input')){
   b.disabled=true;if(item.kind==='choice'&&b.textContent===item.answer)b.classList.add('reviewGood273');else if(b===chosen&&!ok)b.classList.add('reviewBad273')
  }
  feedback.hidden=false;feedback.classList.add(ok?'reviewGood273':'reviewBad273');
  node273('strong',ok?'✓ '+t('Correct!','Дуруст!','Верно!'):'✕ '+t('Incorrect','Нодуруст','Неверно'),feedback);
  node273('p',t('Correct answer: ','Ҷавоби дуруст: ','Правильный ответ: ')+item.answer,feedback);
  const why=Array.isArray(item.why)?item.why[s.lang]||item.why[0]:item.why;
  if(why)node273('p',why,feedback);
  if(!ok)node273('small',t('This question stays in your review list.','Ин савол дар рӯйхати такрор мемонад.','Этот вопрос останется в списке повторения.'),feedback);
  progress.value=position+1;next.hidden=false;next.scrollIntoView({block:'nearest'});
 }
 if(item.kind==='choice'){
  for(const opt of shuffle(item.options)){const b=button273(answers,null,opt,()=>mark(opt,b));}
 }else if(item.kind==='order'){
  const tokens=Array.isArray(item.tokens)&&item.tokens.length?item.tokens:item.answer.split(/\s+/);
  const order=node273('div',null,answers,'reviewOrder273'),bank=node273('div',null,answers,'reviewOrder273'),selected=[];
  let shuffled=shuffle(tokens.map((word,i)=>({word,i})));if(shuffled.length>1&&shuffled.every((w,i)=>w.i===i))shuffled.push(shuffled.shift());
  const check=button273(answers,'reviewCheck273',t('Check answer','Ҷавобро санҷед','Проверить ответ'),()=>mark(selected.map(i=>tokens[i]).join(' ')));
  const reset=button273(answers,'reviewReset273',t('Clear','Тоза кунед','Очистить'),()=>{selected.length=0;redraw()});
  function redraw(){
   order.replaceChildren();bank.replaceChildren();
   for(const i of selected)button273(order,null,tokens[i],()=>{selected.splice(selected.indexOf(i),1);redraw()});
   for(const x of shuffled){const b=button273(bank,null,x.word,()=>{selected.push(x.i);redraw()});b.disabled=selected.includes(x.i)}
   check.disabled=selected.length!==tokens.length;reset.disabled=!selected.length;
  }redraw();
 }else{
  const form=node273('form',null,answers),input=node273('input',null,form);input.id='reviewInput273';input.type='text';input.required=true;input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.placeholder=t('Type your answer','Ҷавобро нависед','Введите ответ');input.setAttribute('aria-label',input.placeholder);
  const check=node273('button',t('Check answer','Ҷавобро санҷед','Проверить ответ'),form);check.type='submit';form.onsubmit=e=>{e.preventDefault();mark(input.value,check)};
 }
}
review=(...a)=>enter('review',reviewDashboard273,a,'profile');
function reviewEntry273(article,id){
 const count=reviewState273().items.length,label='↻ '+t('Review mistakes','Такрори хатоҳо','Работа над ошибками')+' · '+count;
 let b=article.querySelector('button[onclick="review()"]');if(!b){b=button273(null,id,label,()=>review(),'reviewEntry273');article.insertBefore(b,article.children[1]||null)}
 b.id=id;b.textContent=label;b.classList.add('reviewEntry273');b.onclick=()=>review();
}
const reviewProfile273=roots.profile,reviewGames273=roots.games;
roots.profile=function(...args){const ret=reviewProfile273(...args),article=app.querySelector('article');if(article)reviewEntry273(article,'profileReview273');return ret};
roots.games=function(...args){const ret=reviewGames273(...args),article=app.querySelector('article');if(article)reviewEntry273(article,'gamesReview273');return ret};
reviewState273();save();
