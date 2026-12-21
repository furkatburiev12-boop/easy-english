// Revision 270: Activity presentation, inside the existing navigation controller.
// No question, grading, reward, persistence or audio rules are replaced.
const activityKeys270=new Set(['lesson','start','topicGame','begin13','match','exam10','begin14','review','recover81','listeningRound266','grammarRound267','lessonDone270','games','grammarMenu267','listeningMenu266','menu14']);
const quizPrompt270='#grammarPrompt267,#listenQuestion266,#readQuestion253,#prompt,#prompt14,#exPrompt,#word180';
const quizAnswers270='#grammarAnswers267,#listenAnswers266,#readOptions253,#choices,#options14,#exControls,#choices180,#examChoices,#left,#right';
const feedback270='#grammarFeedback267,#listenFeedback266,#readFeedback253,#feedback,#exFeedback,#examFeedback';
const results270='#grammarResult267,#listenResult266,#readResult253,#completed270';
const primary270='#grammarNext267,#listenNext266,#readNext253,#next,#exNext,#examNext,#grammarStart267,#listenStart266,#readStart253,#dialogComplete260,#finish,#grammarFinish267,#readFinish253,#listenMenuReturn266,#continue270';
const count270='#grammarCount267,#listenCount266,#readCount253';
const score270='#grammarScore267,#listenScore266,#readScore253,#lessonEarned270';
let decorateQueued270=false;
function currentArticle270(){return app.querySelector(':scope > article')||app.querySelector('article')}
function enhance270(){
 decorateQueued270=false;
 const article=currentArticle270(),key=view.key;
 if(!article||!activityKeys270.has(key)||app.querySelector('.journey180'))return;
 article.classList.add('activity270');
 article.classList.toggle('gameMenu270',key==='games');
 const prompt=article.querySelector(quizPrompt270),answers=article.querySelector(quizAnswers270);
 let heading=article.querySelector('h2');
 const quiz=!!(prompt||answers);
 if(heading&&!prompt&&article.querySelector('#examChoices'))heading.classList.add('prompt270');
 if(prompt)prompt.classList.add('prompt270');
 article.classList.toggle('quiz270',quiz);
 // Only the actual result views get a result treatment; never the introductory or help cards.
 const headingText=heading?.textContent.trim()||'';
 const result=!!article.querySelector(results270)||(!quiz&&(
  ['topicGame','exam10','begin14'].includes(key)&&!!article.querySelector('button[onclick="home()"],button[onclick="menu14()"]')||
  ['start','begin13','recover81','lesson'].includes(key)&&/^(🏆|✓ Lesson completed|Heart restored!|Дил барқарор шуд!|Сердце восстановлено!)/.test(headingText)));
 if(result){
  article.classList.add('result270');
  const metric=article.querySelector(score270)||Array.from(article.querySelectorAll(':scope > p,:scope > h2')).find(x=>/\d+\s*\/\s*\d+/.test(x.textContent));
  if(metric){metric.classList.add('resultMetric270');const m=metric.textContent.match(/(\d+)\s*\/\s*(\d+)/);if(m&&+m[2]>0)article.style.setProperty('--score270',Math.max(0,Math.min(100,Math.round(+m[1]/+m[2]*100)))+'%')}
 }
 if(key==='games'){
  for(const b of article.querySelectorAll(':scope > button')){
   b.classList.add('gameCard270');
   const call=b.getAttribute('onclick')||'',m=call.match(/start\(modes\[(\d+)\]\)/);
   if(m)b.dataset.gameIcon270=['↔','⇄','✎','🔊','🧩','▦'][+m[1]]||'';
  }
 }
 for(const b of article.querySelectorAll(primary270))b.classList.add('primary270');
 for(const container of article.querySelectorAll(quizAnswers270)){
  for(const b of container.querySelectorAll(':scope > button')){
   // Audio, check and sentence-building controls retain their real function and layout.
   if(!b.matches('[type=submit]')&&!/^\s*🔊|^\s*🎙|^\s*🎤|^\s*📢|^\s*🌐/.test(b.textContent)&&!b.id&&!((container.id==='choices'||container.id==='exControls')&&container.querySelector('input')))b.classList.add('choice270');
  }
 }
 // Legacy translation, vocabulary-test and topic-game screens lacked a progress bar.
 if(quiz&&!article.querySelector('progress')){
  const p=Array.from(article.querySelectorAll(':scope > p')).find(e=>/^(?:[ABC][12]\s*·\s*)?\d+\s*\/\s*\d+$/.test(e.textContent.trim()));
  if(p){
   const m=p.textContent.match(/(\d+)\s*\/\s*(\d+)/),progress=document.createElement('progress');
   progress.id='legacyProgress270';progress.max=Math.max(1,+m[2]);progress.value=Math.max(0,+m[1]-1);
   progress.setAttribute('aria-label',t('Progress','Пешрафт','Прогресс'));p.classList.add('count270');p.after(progress);
  }else if(article.querySelector('#left')&&article.querySelector('#right')){
   const total=article.querySelectorAll('#left button').length,progress=document.createElement('progress'),label=document.createElement('p');
   if(total){progress.id='matchProgress270';progress.max=total;progress.value=article.querySelectorAll('#left button:disabled').length;progress.setAttribute('aria-label',t('Matched pairs','Ҷуфтҳои мувофиқ','Совпавшие пары'));label.id='matchCount270';label.className='count270';label.textContent=progress.value+' / '+total;heading.after(label,progress)}
  }
 }
 if(quiz)for(const p of article.querySelectorAll(count270))p.classList.add('count270');
 for(const b of article.querySelectorAll('button'))if(!b.hidden&&/^(Next|Баъдӣ|Баъдй|Далее|Continue|Идома|Продолжить)$/.test(b.textContent.trim()))b.classList.add('primary270');
}
function queueDecorate270(){
 if(!decorateQueued270){decorateQueued270=true;queueMicrotask(enhance270)}
}
// Record the actual tapped response, never infer correctness from the answer text.
let tapped270=null;
document.addEventListener('click',e=>{
 const btn=e.target.closest('button'),article=currentArticle270();
 tapped270=btn&&article&&article.contains(btn)&&btn.closest(quizAnswers270)?btn:null;
 queueMicrotask(()=>{tapped270=null});
},true);
const oldFx270=fx;
let sparkTimer270=0;
function cue270(ok,showWrong=false){
 if(!ok&&!showWrong)return;
 document.getElementById('answerCue270')?.remove();clearTimeout(sparkTimer270);
 const el=document.createElement('div');el.id='answerCue270';el.className=ok?'cueGood270':'cueBad270';
 el.setAttribute('aria-hidden','true');
 const icon=document.createElement('span');icon.textContent=ok?'✓':'×';icon.className='cueIcon270';
 const text=document.createElement('span');text.textContent=ok?t('Correct!','Дуруст!','Верно!'):t('Incorrect','Нодуруст','Неверно');
 el.append(icon,text);
 if(localStorage.getItem('motion190')==='off')el.classList.add('quiet270');
 document.body.append(el);sparkTimer270=setTimeout(()=>el.remove(),1000);
}
fx=function(kind,...args){
 const ret=oldFx270(kind,...args);
 const article=currentArticle270();
 if((kind!=='right'&&kind!=='wrong')||!article||!activityKeys270.has(view.key)||app.querySelector('.journey180')||(!article.querySelector(quizPrompt270)&&!article.querySelector(quizAnswers270)))return ret;
 const ok=kind==='right',clicked=tapped270;
 cue270(ok,view.key==='topicGame');
 queueMicrotask(()=>{
  if(!article.isConnected)return;
  article.dataset.answer270=ok?'correct':'incorrect';
  // Newer tests already set explicit correct/wrong classes; keep them intact.
  if(clicked&&clicked.isConnected&&clicked.classList.contains('choice270')&&!clicked.matches('.grammarCorrect267,.grammarWrong267,.listenCorrect266,.listenWrong266,.readingCorrect253,.readingWrong253'))clicked.classList.add(ok?'selectedGood270':'selectedBad270');
  const bar=article.querySelector('#legacyProgress270');if(bar)bar.value=Math.min(bar.max,bar.value+1);
  const match=article.querySelector('#matchProgress270');if(match){match.value=article.querySelectorAll('#left button:disabled').length;article.querySelector('#matchCount270').textContent=match.value+' / '+match.max}
  for(const f of article.querySelectorAll(feedback270))if(f.textContent.trim())f.classList.add('feedback270',ok?'feedbackGood270':'feedbackBad270');
 });
 return ret;
};
function presentCompletion270(i,j,earned){
 const title=units[i].name[s.lang]||units[i].name[0],
 names=[t('Vocabulary','Луғат','Словарь'),t('Grammar','Грамматика','Грамматика'),t('Practice','Машқ','Практика'),t('Conversation','Муколама','Диалог'),t('Reading','Хониш','Чтение')];
 show('<article id="completed270" class="activity270 result270"><h2 id="completedTitle270"></h2><p id="completedTopic270"></p><div id="lessonEarned270" class="resultMetric270"></div><p id="lessonTotal270"></p><progress max="1" value="1"></progress><button id="continue270" class="primary270" type="button"></button></article>');
 const set=(id,v)=>{document.getElementById(id).textContent=v};
 set('completedTitle270',t('Lesson completed!','Дарс анҷом ёфт!','Урок завершён!'));
 set('completedTopic270',title+' · '+names[j]);
 set('lessonEarned270',earned?'+'+earned+' XP':t('Already completed','Қаблан анҷом ёфтааст','Уже завершён'));
 set('lessonTotal270',t('Total experience','Холи умумӣ','Общий опыт')+' · '+s.xp+' XP');
 document.querySelector('#completed270 progress').setAttribute('aria-label',t('Lesson completed','Дарс анҷом ёфт','Урок завершён'));
 const btn=document.getElementById('continue270');btn.textContent=t('Continue','Идома','Продолжить');btn.onclick=()=>home();
}
const priorComplete270=complete;
complete=function(i,j){
 const xpBefore=s.xp;
 const ret=priorComplete270(i,j);
 // Grammar and reading have their own full score/review screens. Do not show two results.
 // Vocabulary, direct practice completion and conversation previously jumped straight to the map.
 if([0,2,3].includes(j)&&units[i]&&app.querySelector('.journey180')&&view.key==='home'){
  enter('lessonDone270',presentCompletion270,[i,j,Math.max(0,s.xp-xpBefore)],'home');
 }
 return ret;
};
