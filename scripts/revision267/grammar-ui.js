// Revision 267: topic-specific grammar tests, with the original theory preserved.
var grammarLevel267=0,grammarSession267=null;
const grammarBounds267=[0,12,32,52,72,92],grammarLevels267=['A1','A2','B1','B2','C1'];
function grammarEl267(id){return document.getElementById(id)}
function grammarBest267(i){
 const value=s.grammarBest267&&s.grammarBest267[i];
 return Number.isInteger(value)&&value>=0&&value<=grammarBank267[i].questions.length?value:0;
}
function grammarMenu267(){
 show('<article id="grammarMenu267"><h2 id="grammarMenuTitle267"></h2><label id="grammarLevelLabel267" for="grammarLevel267"></label><select id="grammarLevel267"></select><div id="grammarTopics267"></div></article>');
 const el=grammarEl267;
 el('grammarMenuTitle267').textContent='📝 '+t('Grammar practice','Машқҳои грамматикӣ','Грамматические упражнения');
 el('grammarLevelLabel267').textContent=t('Level','Сатҳ','Уровень');
 const select=el('grammarLevel267'),list=el('grammarTopics267');
 for(let n=0;n<5;n++){const o=document.createElement('option');o.value=n;o.textContent=grammarLevels267[n];select.append(o)}
 select.value=grammarLevel267;
 function topics(){
  list.replaceChildren();
  for(let i=grammarBounds267[grammarLevel267];i<grammarBounds267[grammarLevel267+1];i++){
   const box=document.createElement('button');box.type='button';box.className='grammarTopic267';box.dataset.topic=i;
   const title=document.createElement('strong');title.textContent=grammarBank267[i].title;
   const info=document.createElement('small'),best=grammarBest267(i);
   info.textContent=(units[i].name[s.lang]||units[i].name[0])+' · '+grammarBank267[i].questions.length+' '+t('questions','савол','вопросов')+(best?' · '+t('Best','Беҳтарин','Лучший результат')+' '+best+'/6':'');
   box.append(title,info);box.onclick=()=>grammarRound267(i,false);list.append(box);
  }
 }
 select.onchange=()=>{grammarLevel267=Number(select.value);topics()};topics();
}
function grammarNormalize267(value){
 return String(value).normalize('NFKC').toLowerCase().replace(/[‘’]/g,"'").trim().replace(/[.!?,;:]+$/g,'').trim().replace(/\s+/g,' ');
}
function grammarCorrectSentence267(q){
 if(!q.prompt)return q.answer;
 return q.prompt.replace('___',q.answer).replace(/\s*\([^)]*\)/g,'').replace(/\s+([,.!?])/g,'$1').trim();
}
const grammarShow267=show;
show=function(h){
 if(grammarSession267&&!String(h).includes('id="grammarQuiz267"'))grammarSession267=null;
 return grammarShow267(h);
};
function grammarRound267(i,core=false){
 const entry=grammarBank267[i];if(!entry)return grammarMenu267();
 const questions=entry.questions,session={i,core:!!core,entry,questions,pos:0,correct:0,answers:[],locked:false,finished:false,completeClicked:false};
 grammarSession267=session;
 const el=grammarEl267,active=()=>grammarSession267===session,set=(id,value)=>{el(id).textContent=value};
 function heading(){
  set('grammarTitle267',entry.title);
  set('grammarTopicMeta267',grammarLevels267[lev206(i)]+' · '+(units[i].name[s.lang]||units[i].name[0]));
 }
 const title='<h2 id="grammarTitle267"></h2><p id="grammarTopicMeta267" class="grammarMeta267"></p>';
 function draw(){
  if(!active()||session.finished)return;
  const pos=session.pos,q=questions[pos];session.locked=false;
  show('<article id="grammarQuiz267">'+title+'<p id="grammarCount267" class="grammarMeta267"></p><progress id="grammarProgress267"></progress><details class="grammarRule267"><summary id="grammarRuleLabel267"></summary><p id="grammarRuleText267"></p></details><p id="grammarKind267" class="grammarMeta267"></p><h3 id="grammarPrompt267"></h3><div id="grammarAnswers267"></div><div id="grammarFeedback267" role="status" aria-live="polite" hidden><strong id="grammarFeedbackTitle267"></strong><p id="grammarCorrect267"></p><p id="grammarWhy267"></p></div><button id="grammarNext267" class="grammarPrimary267" type="button" hidden></button></article>');
  heading();set('grammarCount267',t('Question','Савол','Вопрос')+' '+(pos+1)+' / '+questions.length);
  el('grammarProgress267').max=questions.length;el('grammarProgress267').value=pos;el('grammarProgress267').setAttribute('aria-label',t('Progress','Пешрафт','Прогресс'));
  set('grammarRuleLabel267',t('Review the rule','Қоидаро боз хонед','Повторить правило'));
  set('grammarRuleText267',entry.rule[s.lang]||entry.rule[0]);
  set('grammarKind267',q.kind==='choice'?t('Choose the missing word or phrase','Калима ё ибораи норасидаро интихоб кунед','Выберите пропущенное слово или выражение'):q.kind==='correct'?t('Choose the grammatically correct sentence','Ҷумлаи аз ҷиҳати грамматикӣ дурустро интихоб кунед','Выберите грамматически правильное предложение'):q.kind==='type'?t('Write the correct form','Шакли дурустро нависед','Напишите правильную форму'):t('Put the words in order','Калимаҳоро бо тартиби дуруст ҷойгир кунед','Расположите слова в правильном порядке'));
  set('grammarPrompt267',q.prompt||'');el('grammarPrompt267').hidden=!q.prompt;
  const next=el('grammarNext267'),answers=el('grammarAnswers267');
  next.textContent=pos+1===questions.length?t('See result','Натиҷаро бинед','Посмотреть результат'):t('Next','Баъдӣ','Далее');
  next.onclick=()=>{if(!active()||!session.locked||session.pos!==pos)return;session.pos++;if(session.pos===questions.length)result();else draw()};
  function mark(value,selected){
   if(!active()||session.pos!==pos||session.locked||!String(value).trim())return;
   session.locked=true;
   const ok=(q.kind==='type'||q.kind==='order')?[q.answer,...(q.alternates||[])].some(a=>grammarNormalize267(a)===grammarNormalize267(value)):value===q.answer;
   session.answers.push({q,value,ok});if(ok)session.correct++;fx(ok?'right':'wrong');
   for(const b of answers.querySelectorAll('button,input')){
    b.disabled=true;
    if((q.kind==='choice'||q.kind==='correct')&&b.textContent===q.answer)b.classList.add('grammarCorrect267');
    else if(b===selected&&!ok)b.classList.add('grammarWrong267');
   }
   const feedback=el('grammarFeedback267');feedback.hidden=false;feedback.className=ok?'grammarFeedbackGood267':'grammarFeedbackBad267';
   set('grammarFeedbackTitle267',ok?'✓ '+t('Correct!','Дуруст!','Верно!'):'✕ '+t('Incorrect','Нодуруст','Неверно'));
   set('grammarCorrect267',t('Correct answer','Ҷавоби дуруст','Правильный ответ')+': '+q.answer+(q.prompt?' · '+grammarCorrectSentence267(q):''));
   set('grammarWhy267',entry.rule[s.lang]||entry.rule[0]);
   el('grammarProgress267').value=pos+1;next.hidden=false;
   // A wrong answer never hides the Next button or ends the test.
   requestAnimationFrame(()=>{if(active()&&session.pos===pos){try{next.scrollIntoView({block:'center',behavior:'smooth'})}catch(e){}}});
  }
  if(q.kind==='type'){
   const form=document.createElement('form'),input=document.createElement('input'),submit=document.createElement('button');
   input.type='text';input.id='grammarInput267';input.autocomplete='off';input.autocapitalize='off';input.spellcheck=false;input.placeholder=t('Type your answer','Ҷавобро нависед','Введите ответ');input.setAttribute('aria-label',input.placeholder);input.required=true;
   submit.type='submit';submit.textContent=t('Check answer','Ҷавобро санҷед','Проверить ответ');
   form.onsubmit=e=>{e.preventDefault();mark(input.value,submit)};form.append(input,submit);answers.append(form);
  }else if(q.kind==='order'){
   const label=document.createElement('p'),chosen=document.createElement('div'),bank=document.createElement('div'),row=document.createElement('div'),clear=document.createElement('button'),submit=document.createElement('button');
   label.className='grammarMeta267';label.textContent=t('Tap each word to build the sentence. Tap a selected word to remove it.','Барои сохтани ҷумла калимаҳоро пахш кунед. Барои хориҷ кардан калимаи интихобшударо пахш кунед.','Нажимайте на слова, чтобы составить предложение. Нажмите выбранное слово, чтобы убрать его.');
   chosen.className='grammarWordZone267 grammarOrdered267';chosen.id='grammarOrdered267';chosen.setAttribute('aria-label',t('Your sentence','Ҷумлаи шумо','Ваше предложение'));
   bank.className='grammarWordZone267';bank.id='grammarWordBank267';bank.setAttribute('aria-label',t('Available words','Калимаҳои дастрас','Доступные слова'));
   const shuffled=shuffle(q.tokens.map((word,k)=>({word,k}))),selected=[];
   if(shuffled.every((x,j)=>x.k===j)){shuffled.push(shuffled.shift())}
   function chip(word,k,fn){
    const b=document.createElement('button');b.type='button';b.dataset.wordIndex=k;b.textContent=word;b.onclick=fn;return b;
   }
   function update(){
    chosen.replaceChildren();bank.replaceChildren();
    for(const k of selected)chosen.append(chip(q.tokens[k],k,()=>{if(!session.locked){selected.splice(selected.indexOf(k),1);update()}}));
    for(const x of shuffled){const b=chip(x.word,x.k,()=>{if(!session.locked&&!selected.includes(x.k)){selected.push(x.k);update()}});b.disabled=selected.includes(x.k);bank.append(b)}
    clear.disabled=!selected.length||session.locked;submit.disabled=selected.length!==q.tokens.length||session.locked;
   }
   clear.type=submit.type='button';clear.id='grammarClear267';submit.id='grammarCheckOrder267';clear.textContent=t('Clear','Тоза кунед','Очистить');submit.textContent=t('Check answer','Ҷавобро санҷед','Проверить ответ');
   clear.onclick=()=>{if(!session.locked){selected.length=0;update()}};
   submit.onclick=()=>{if(selected.length===q.tokens.length)mark(selected.map(k=>q.tokens[k]).join(' '),submit)};
   row.className='grammarWordActions267';row.append(clear,submit);answers.append(label,chosen,bank,row);update();
  }else{
   for(const option of shuffle(q.options)){const button=document.createElement('button');button.type='button';button.textContent=option;button.onclick=()=>mark(option,button);answers.append(button)}
  }
 }
 function result(){
  if(!active()||session.finished)return;session.finished=true;
  const best=grammarBest267(i),gain=core?0:Math.max(0,session.correct-best);
  if(!s.grammarBest267||typeof s.grammarBest267!=='object'||Array.isArray(s.grammarBest267))s.grammarBest267={};
  s.grammarBest267[i]=Math.max(best,session.correct);
  if(gain)earn(gain);else save();
  show('<article id="grammarQuiz267">'+title+'<h3 id="grammarResult267"></h3><div class="grammarScore267" id="grammarScore267"></div><progress id="grammarFinalProgress267"></progress><p id="grammarMistakes267"></p><p id="grammarReward267"></p><button id="grammarFinish267" class="grammarPrimary267" type="button"></button><button id="grammarRetry267" type="button"></button><details class="grammarRule267"><summary id="grammarReviewLabel267"></summary><div id="grammarReview267"></div></details></article>');
  heading();set('grammarResult267','✓ '+t('Grammar test finished!','Санҷиши грамматикӣ анҷом ёфт!','Грамматический тест завершен!'));
  set('grammarScore267',session.correct+' / '+questions.length+' · '+Math.round(session.correct*100/questions.length)+'%');
  el('grammarFinalProgress267').max=questions.length;el('grammarFinalProgress267').value=session.correct;
  set('grammarMistakes267',t('Incorrect answers','Ҷавобҳои нодуруст','Неправильные ответы')+': '+(questions.length-session.correct));
  set('grammarReward267',core?(s.done.includes(i+'-1')?t('Lesson already completed.','Дарс қаблан анҷом ёфтааст.','Урок уже завершен.'):t('Complete the lesson to collect 10 XP.','Барои гирифтани 10 XP дарсро анҷом диҳед.','Завершите урок, чтобы получить 10 XP.')):gain?'⭐ +'+gain+' XP':t('No new XP · Try to improve your best score.','XP-и нав нест · Натиҷаи беҳтаринатонро беҳтар кунед.','Нет новых XP · Попробуйте улучшить лучший результат.'));
  set('grammarFinish267',core?t('Complete lesson','Анҷоми дарс','Завершить урок'):t('Choose another topic','Мавзӯи дигарро интихоб кунед','Выбрать другую тему'));
  el('grammarFinish267').onclick=()=>{if(!active()||session.completeClicked)return;session.completeClicked=true;el('grammarFinish267').disabled=true;if(core)complete(i,1);else grammarMenu267()};
  set('grammarRetry267',t('Try again','Боз кӯшиш кунед','Попробовать снова'));
  el('grammarRetry267').onclick=()=>{if(active())grammarRound267(i,core)};
  set('grammarReviewLabel267',t('Review your answers','Ҷавобҳои худро санҷед','Просмотреть свои ответы'));
  const review=el('grammarReview267');
  session.answers.forEach(({q,value,ok},k)=>{
   const row=document.createElement('section'),prompt=document.createElement('strong'),chosen=document.createElement('p'),answer=document.createElement('p'),rule=document.createElement('p');
   prompt.textContent=(k+1)+'. '+(q.prompt||t(q.kind==='order'?'Word order':'Correct sentence',q.kind==='order'?'Тартиби калимаҳо':'Ҷумлаи дуруст',q.kind==='order'?'Порядок слов':'Правильное предложение'));
   chosen.textContent=(ok?'✓ ':'✕ ')+t('Your answer','Ҷавоби шумо','Ваш ответ')+': '+value;
   answer.textContent=t('Correct answer','Ҷавоби дуруст','Правильный ответ')+': '+grammarCorrectSentence267(q);
   rule.textContent=entry.rule[s.lang]||entry.rule[0];row.className=ok?'grammarReviewGood267':'grammarReviewBad267';row.append(prompt,chosen,answer,rule);review.append(row);
  });
 }
 draw();
}
const grammarPriorLesson267=lesson;
lesson=function(i,j){
 const ret=grammarPriorLesson267(i,j);
 if(j!==1||!grammarBank267[i])return ret;
 const article=app.querySelector('article'),first=article?.querySelector('.grammarChoice194');
 if(!article||!first)return ret;
 // The legacy check heading precedes its prompt and answer choices.
 // The user-approved theory, explanations, forms and examples stay intact.
 const prompt=first.previousElementSibling,heading=prompt?.previousElementSibling;
 if(!heading||heading.tagName!=='H3'||heading.parentElement!==article)return ret;
 const practice=document.createElement('section'),label=document.createElement('h3'),button=document.createElement('button');
 practice.id='grammarPractice267';label.textContent=t('Grammar practice','Машқҳои грамматикӣ','Грамматические упражнения');
 button.type='button';button.id='grammarStart267';button.className='grammarPrimary267';button.textContent=t('Start grammar test','Санҷиши грамматикиро оғоз кунед','Начать грамматический тест')+' · '+grammarBank267[i].questions.length;
 button.onclick=()=>grammarRound267(i,true);practice.append(label,button);
 let node=heading;while(node){const next=node.nextElementSibling;node.remove();node=next}article.append(practice);
 return ret;
};
const grammarPriorGames267=games;
games=function(...args){
 const ret=grammarPriorGames267(...args),article=app.querySelector('article');
 if(article){const b=document.createElement('button');b.type='button';b.id='grammarGame267';b.textContent='📝 '+t('Grammar practice','Машқҳои грамматикӣ','Грамматические упражнения');b.onclick=()=>{grammarLevel267=Math.max(0,Math.min(4,level));grammarMenu267()};const listening=article.querySelector('#listeningGame266');if(listening)listening.after(b);else article.prepend(b)}
 return ret;
};
