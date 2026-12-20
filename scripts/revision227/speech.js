function recordingPanel222(c,target,e){
 const style=document.createElement('style');
 style.textContent=`
 .recording222[hidden],.recording222 [hidden]{display:none!important}
 .recording222{position:fixed;inset:0;z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(14,9,31,.78);box-sizing:border-box;overscroll-behavior:contain}
 .recording222-card{box-sizing:border-box;width:min(100%,400px);max-height:90vh;overflow:auto;padding:24px 20px 18px;border:1px solid #a28bdc;border-radius:28px;text-align:center;color:#f8f5ff;background:#28213d;box-shadow:0 22px 70px #080415a0}
 .recording227-progress{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:14px;font-weight:700;color:#ded6ee;margin:0 0 12px}
 .recording227-track{height:7px;background:#4f4567;border-radius:10px;overflow:hidden;margin:0 0 21px}
 .recording227-track span{display:block;height:100%;background:linear-gradient(90deg,#9864fa,#c3aaff);border-radius:10px}
 .recording222[data-state="correct"] .recording227-track span{background:#62dcb2}
 .recording222-target{font-size:clamp(20px,5vw,30px);font-weight:750;line-height:1.3;margin:0 0 24px;overflow-wrap:anywhere}
 .recording222-mic{position:relative;display:flex;align-items:center;justify-content:center;width:96px;height:96px;margin:8px auto 24px;border-radius:50%;background:#5b3d92;border:2px solid #d9c6ff;color:white;font-size:48px;line-height:1;box-sizing:border-box}
 .recording222[data-state="listening"] .recording222-mic{background:#b72048;border-color:#ffb3ca;box-shadow:0 0 0 9px #fa668a45;animation:recordingPulse222 1.35s ease-in-out infinite}
 @keyframes recordingPulse222{0%,100%{box-shadow:0 0 0 7px #fa668a44}50%{box-shadow:0 0 0 16px #fa668a15}}
 .recording222[data-state="correct"] .recording222-mic{background:#177c58;border-color:#88eac3;box-shadow:0 0 0 9px #55d6a42b}
 .recording222[data-state="retry"] .recording222-mic{background:#614889;border-color:#d1bbfb}
 .recording222-state{font-size:25px;font-weight:800;line-height:1.25;margin:0 0 7px;color:#f8f5ff}
 .recording222[data-state="listening"] .recording222-state{color:#ffc6d7}
 .recording222-hint{font-size:16px;color:#ded6ee;line-height:1.45;margin:0 0 20px;white-space:pre-line;overflow-wrap:anywhere}
 .recording222-actions{display:flex;flex-direction:column;gap:9px}
 .recording222-actions button{width:100%;margin:0!important;min-height:49px;padding:13px 12px;font-size:16px;border-radius:16px;color:#fff;background:#49386b;border:1px solid #8c77b6;box-shadow:none}
 .recording222-actions button:first-of-type{background:#a22c53;border-color:#da7b9b}
 .recording222[data-state="correct"] .recording222-actions button:not([hidden]){background:#177c58;border-color:#88eac3;font-weight:800}
 #exNext.speechNext226:not([hidden]){background:linear-gradient(135deg,#8c49ed,#6727bd)!important;color:#fff!important;font-weight:800;min-height:54px}
 @media(prefers-reduced-motion:reduce){.recording222[data-state="listening"] .recording222-mic{animation:none}}
 `;
 const panel=document.createElement('div');panel.className='recording222';panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label',t('Offline speaking','Гуфтори офлайн','Автономная речь'));
 const card=document.createElement('div');card.className='recording222-card';
 const progress=document.createElement('div');progress.className='recording227-progress';
 const count=document.createElement('span');count.textContent=(e.pos+1)+' / '+e.items.length;
 const points=document.createElement('span');points.textContent='★ '+(e.score*5)+' XP';progress.append(count,points);
 const track=document.createElement('div');track.className='recording227-track';track.setAttribute('role','progressbar');track.setAttribute('aria-valuemin','0');track.setAttribute('aria-valuemax',String(e.items.length));track.setAttribute('aria-valuenow',String(e.pos));
 const fill=document.createElement('span');fill.style.width=(100*e.pos/e.items.length)+'%';track.append(fill);
 const phrase=document.createElement('div');phrase.className='recording222-target';phrase.textContent=target;
 const microphone=document.createElement('div');microphone.className='recording222-mic';microphone.textContent='🎙️';microphone.setAttribute('aria-hidden','true');
 const title=document.createElement('div');title.className='recording222-state';title.setAttribute('role','status');title.setAttribute('aria-live','polite');
 const hint=document.createElement('div');hint.className='recording222-hint';
 const actions=document.createElement('div');actions.className='recording222-actions';
 card.append(progress,track,phrase,microphone,title,hint,actions);panel.append(card);c.append(style,panel);
 const show=status=>{
  panel.hidden=false;panel.dataset.state=status;microphone.textContent='🎙️';
  const states={
   checking:[t('Preparing microphone…','Микрофон омода мешавад…','Подготовка микрофона…'),t('Wait until the microphone turns red.','То сурх шудани микрофон интизор шавед.','Дождитесь, пока микрофон станет красным.')],
   permission:[t('Allow microphone access','Ба микрофон иҷозат диҳед','Разрешите доступ к микрофону'),t('Allow access to begin speaking.','Барои оғози гуфтор иҷозат диҳед.','Разрешите доступ, чтобы начать говорить.')],
   listening:[t('Speak now','Ҳоло гап занед','Говорите сейчас'),t('Read the whole sentence, then tap Finish speaking (30 seconds maximum).','Ҷумларо пурра хонед, баъд «Анҷоми гуфтор»-ро пахш кунед (то 30 сония).','Прочитайте всё предложение, затем нажмите «Завершить речь» (до 30 секунд).')],
   processing:[t('Checking your speech…','Гуфтори шумо санҷида мешавад…','Проверяю вашу речь…'),t('Please wait for the result.','Лутфан натиҷаро интизор шавед.','Дождитесь результата.')]
  };
  const words=states[status]||states.checking;title.textContent=words[0];hint.textContent=words[1];
 };
 const review=(correct,message)=>{
  panel.hidden=false;panel.dataset.state=correct?'correct':'retry';microphone.textContent=correct?'✓':'↻';
  title.textContent=correct?t('Correct!','Дуруст!','Правильно!'):t('Try again','Боз кӯшиш кунед','Попробуйте снова');
  hint.textContent=message;
  if(correct){points.textContent='★ '+(e.score*5)+' XP';fill.style.width=(100*(e.pos+1)/e.items.length)+'%';track.setAttribute('aria-valuenow',String(e.pos+1))}
 };
 return {panel,actions,show,review,hide:()=>{panel.hidden=true;panel.dataset.state='idle';}};
}
let speechSequence219=0;
let speechPending219=null, setupPending220=null;
window.speechResult219=function(id,alternatives,error){
 if(speechPending219&&speechPending219.id===id){const cb=speechPending219.finish;speechPending219=null;cb(alternatives,error)}
};
window.offlineState220=function(id,status){if(speechPending219&&speechPending219.id===id)speechPending219.state(status)};
window.offlineSetup220=function(id,status,progress){if(setupPending220&&setupPending220.id===id){const cb=setupPending220.finish;if(!['downloading','checking','installing'].includes(status))setupPending220=null;cb(status,progress)}};
function speech219(c,e,target,button){
 const info=document.createElement('p');info.setAttribute('role','status');c.append(info);
 const isAndroid=!!window.AndroidVoice;
 const offline=isAndroid&&typeof AndroidVoice.recognizeOffline220==='function'&&typeof AndroidVoice.finishOffline221==='function';
 const native=isAndroid&&typeof AndroidVoice.recognizeSpeech==='function';
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 info.textContent=t('Download the English model once (about 40 MB). Your voice is processed only on your phone.','Модели англисиро як бор боргирӣ кунед (тақрибан 40 МБ). Овоз танҳо дар телефони шумо коркард мешавад.','Загрузите английскую модель один раз (около 40 МБ). Голос обрабатывается только на вашем телефоне.');
 if(isAndroid&&!offline){info.textContent=t('Install Easy English 22.5 APK to enable offline speaking.','Барои машқи гуфтор бе интернет APK-и Easy English 22.5-ро насб кунед.','Для автономной речи установите APK Easy English 22.5.');}
 if(offline&&typeof AndroidVoice.accuracy224!=='function'){info.textContent=t('Install the 22.4 APK for improved offline recognition. Your downloaded model stays installed.','Барои беҳтар шудани шинохти офлайн APK-и 22.4-ро насб кунед. Модели боргирифташуда нигоҳ дошта мешавад.','Установите APK 22.4 для улучшенного распознавания. Модель сохранится.');}
 if(!offline&&!native&&!R){info.textContent=t('Speech recognition is unavailable. You can still practise aloud.','Шинохти овоз дастнорас аст. Метавонед бо овоз машқ кунед.','Распознавание речи недоступно. Можно практиковаться вслух.');return}
 const recording=offline?recordingPanel222(c,target,e):null;
 let attempt=0, mode='', active=false, setting=false, reviewing=false, reviewAction=null;
 const controls=[];
 const current=()=>document.getElementById('exControls')===c;
 const visible=()=>current()&&!e.locked;
 const reset=()=>{active=false;mode='';reviewing=false;reviewAction=null;controls.forEach(b=>b.disabled=setting);if(recording)recording.hide();if(cancel){cancel.hidden=true;cancel.textContent=t('Cancel listening','Қатъи гӯшкунӣ','Отменить прослушивание')}if(doneButton){doneButton.hidden=true;doneButton.disabled=false}if(reviewButton)reviewButton.hidden=true};
 const control=(label,fn)=>{let b=button(label,fn);controls.push(b);return b};
 function showReview(correct,message){
  active=false;mode='';reviewing=true;doneButton.hidden=true;
  // Award immediately when recognized. Keep the review dialog over the locked question.
  if(correct)grade13(correct,target);
  recording.review(!!correct,correct?'+5 XP\n'+message:message);
  const last=e.pos+1>=e.items.length;
  reviewButton.textContent=correct?(last?t('Finish game','Анҷоми бозӣ','Завершить игру'):t('Next','Баъдӣ','Далее')):t('Try again','Боз кӯшиш кунед','Попробуйте снова');
  reviewButton.hidden=false;reviewButton.disabled=false;cancel.hidden=!!correct;cancel.textContent=t('Close','Пӯшидан','Закрыть');
  reviewAction=()=>{
   if(!current()||!reviewing)return;
   if(correct){
    const next=document.getElementById('exNext');
    if(!e.locked||!next||next.hidden||next.disabled)return;
    reset();
    // Only a successful Next may carry the offline mode into a new question.
    e.speechContinue227=!last;
    next.click();
    if(last&&e.pos>=e.items.length){
     show('<article><h2>🏆 '+t('Game completed!','Бозӣ анҷом ёфт!','Игра завершена!')+'</h2><p style="font-size:1.5em;font-weight:800">'+e.score+' / '+e.items.length+'</p><p style="font-size:1.3em;font-weight:800;color:#9c80ff">★ +'+(e.score*5)+' XP</p><button onclick="begin13('+Number(e.m)+')">'+t('Play again','Бозӣ аз нав','Играть снова')+'</button><button onclick="games()">'+t('Back to games','Бозгашт ба бозиҳо','Назад к играм')+'</button></article>');
    }
   }else if(visible()){reset();begin('offline')}
  };
 }
 function finish(id,alts,error){
  if(attempt!==id||!visible()||!active)return;
  const wasOffline=mode==='offline'&&!!recording;
  const heard=Array.isArray(alts)?alts.filter(x=>typeof x==='string'&&x.trim()):[];
  if(!error&&!heard.length)error='no-speech';
  if(error){
   const messages={
    'offline-unavailable':t('On-device recognition is not available. Enable or update your Android speech service, or choose online speaking.','Шинохти овоз дар дастгоҳ дастнорас аст. Хидмати овозии Android-ро фаъол ё навсозӣ кунед, ё машқи онлайнро интихоб кунед.','Автономное распознавание недоступно. Включите или обновите голосовую службу Android либо выберите онлайн-режим.'),
    'offline-model':t('English model is not installed. Connect to Wi-Fi and download it once.','Модели англисӣ насб нашудааст. Ба Wi-Fi пайваст шуда, онро як бор боргирӣ кунед.','Английская офлайн-модель не готова. Подключитесь к Wi-Fi и нажмите «Настроить английский офлайн».'),
    'offline-unsupported':t('This speech service does not offer an English offline model. Try updating the service or use online speaking.','Ин хидмат модели англисии офлайн надорад. Хидматро навсозӣ кунед ё машқи онлайнро истифода баред.','Эта служба не поддерживает английскую офлайн-модель. Обновите её или используйте онлайн-режим.'),
    'offline-timeout':t('Offline recognition timed out. Please try again.','Муҳлати шинохти офлайн гузашт. Боз кӯшиш кунед.','Истекло время автономного распознавания. Попробуйте снова.'),
    'offline-error':t('Local recognition could not start. Check microphone access or restart the app.','Шинохти маҳаллӣ оғоз нашуд. Дастрасӣ ба микрофонро санҷед ё барномаро боз кушоед.','Не удалось запустить локальное распознавание. Проверьте микрофон или перезапустите приложение.'),
    'audio-error':t('Microphone could not record. Check microphone access and try again.','Микрофон сабт карда натавонист. Дастрасиро санҷед ва боз кӯшиш кунед.','Не удалось записать звук. Проверьте доступ к микрофону и попробуйте снова.'),
    unavailable:t('Online speech service unavailable.','Хидмати овозии онлайн дастнорас аст.','Онлайн-служба распознавания недоступна.'),
    cancelled:t('Listening cancelled. Try again.','Шинохт қатъ шуд. Боз кӯшиш кунед.','Распознавание отменено. Попробуйте снова.'),
    'not-allowed':t('Microphone permission denied. Allow it in Android app settings.','Иҷозати микрофон дода нашуд. Онро дар танзимоти Android иҷозат диҳед.','Доступ к микрофону отклонён. Разрешите его в настройках приложения Android.'),
    'no-speech':t('No clear speech detected. Please try again.','Овози равшан шунида нашуд. Боз кӯшиш кунед.','Чёткая речь не обнаружена. Попробуйте снова.'),
    network:t('Online recognition needs a working internet connection.','Барои шинохти онлайн интернет лозим аст.','Для онлайн-распознавания требуется интернет.'),
    busy:t('Speech service is busy. Try again.','Хидмати овоз банд аст. Боз кӯшиш кунед.','Служба занята. Попробуйте снова.')
   };
   info.textContent=messages[error]||messages['offline-error'];if(wasOffline&&error!=='cancelled')showReview(null,info.textContent);else reset();return;
  }
  let correct=heard.find(x=>norm13(x)===norm13(target));
  info.textContent=t('Heard: ','Шунида шуд: ','Распознано: ')+(correct||heard[0]);
  if(wasOffline){
   if(correct&&correct!==heard[0]){
    info.textContent=t('Matching interpretation: ','Варианти мувофиқ: ','Подходящий вариант: ')+correct+'\n'+t('First interpretation: ','Варианти аввал: ','Первый вариант: ')+heard[0];
   }else if(!correct){
    const expected=norm13(target).trim().split(/\s+/),actual=norm13(heard[0]).trim().split(/\s+/);
    const differences=expected.length===actual.length?expected.map((w,i)=>w!==actual[i]?i:-1).filter(i=>i>=0):[];
    if(differences.length===1){const i=differences[0];info.textContent+='\n'+t('Check this word: ','Ин калимаро санҷед: ','Проверьте слово: ')+expected[i]+' ('+t('heard: ','шунида шуд: ','распознано: ')+actual[i]+')';}
    info.textContent+='\n'+t('No points lost.','Хол кам намешавад.','Баллы не списаны.');
   }
   showReview(correct,info.textContent);return
  }
  reset();if(correct){grade13(correct,target);return}
  info.textContent+=' — '+t('Try again. No points lost.','Боз кӯшиш кунед. Хол кам намешавад.','Попробуйте снова.');
 }
 function begin(which){
  if(!visible()||active||setting||reviewing)return;
  if(which==='offline'&&!offline)return;
  const id=++speechSequence219;attempt=id;active=true;mode=which;
  controls.forEach(b=>b.disabled=true);
  cancel.hidden=which!=='offline';doneButton.hidden=true;doneButton.disabled=false;if(which==='offline'&&recording)recording.show('checking');
  info.textContent=t('Preparing recognition…','Шинохти овоз омода мешавад…','Подготовка распознавания…');
  let state=status=>{if(attempt!==id||!visible()||!active)return;
   let texts={checking:t('Checking the offline English model…','Модели англисии офлайн санҷида мешавад…','Проверка английской офлайн-модели…'),permission:t('Allow microphone access to continue.','Барои идома ба микрофон иҷозат диҳед.','Разрешите доступ к микрофону.'),listening:t('Listening offline. Speak now, then tap Finish speaking.','Бе интернет гӯш мекунад. Ҳоло гап занед, баъд «Анҷоми гуфтор»-ро пахш кунед.','Слушаю без интернета. Говорите, затем нажмите «Завершить речь».'),processing:t('Checking speech…','Овоз санҷида мешавад…','Проверяю речь…')};
   info.textContent=texts[status]||info.textContent;doneButton.hidden=status!=='listening';if(which==='offline'&&recording)recording.show(status);
  };
  try{
   if(typeof speechToken203!=='undefined')++speechToken203;
   if(typeof player203!=='undefined'&&player203){player203.pause();player203=null}
   if(window.speechSynthesis)window.speechSynthesis.cancel();
   if(which==='offline'||native){
    speechPending219={id,finish:(a,err)=>finish(id,a,err),state};
    if(which==='offline')AndroidVoice.recognizeOffline220(id);else AndroidVoice.recognizeSpeech(id);
   }else{
    const r=new R();r.lang='en-GB';r.maxAlternatives=5;r.interimResults=false;
    let done=false;const settle=(values,err)=>{if(!done){done=true;finish(id,values,err)}};
    r.onresult=ev=>settle(Array.from(ev.results[0],x=>x.transcript),'');r.onerror=ev=>settle([],ev.error||'unavailable');r.onend=()=>settle([],'no-speech');r.start();
   }
  }catch(err){if(speechPending219&&speechPending219.id===id)speechPending219=null;finish(id,[],'unavailable')}
 }
 if(offline){
  control('🎙️ '+t('Speak offline','Бе интернет гап занед','Говорить офлайн'),()=>begin('offline'));
  control(t('Download English model (40 MB, once)','Боргирии модели англисӣ (40 МБ, як бор)','Загрузить английскую модель (40 МБ, один раз)'),()=>{
   if(!visible()||active||setting||reviewing)return;setting=true;controls.forEach(b=>b.disabled=true);
   const id=++speechSequence219;
   const callback=(status,progress)=>{
    if(!visible())return;
    if(status==='checking'||status==='downloading'||status==='installing'){
     info.textContent=status==='installing'?t('Installing and verifying English model…','Модели англисӣ насб ва санҷида мешавад…','Установка и проверка английской модели…'):status==='checking'?t('Checking model…','Модел санҷида мешавад…','Проверка модели…'):t('Downloading English model: ','Боргирии модели англисӣ: ','Загрузка английской модели: ')+Math.max(0,Math.min(100,progress))+'%';return;
    }
    setting=false;reset();
    const texts={
     ready:t('English offline model is ready. Tap Speak offline.','Модели англисии офлайн омода аст. «Бе интернет гап занед»-ро пахш кунед.','Английская офлайн-модель готова. Нажмите «Говорить офлайн».'),
     scheduled:t('Download requested. Keep internet on, then try offline speaking again later.','Боргирӣ дархост шуд. Интернетро фаъол нигоҳ дошта, баъд боз кӯшиш кунед.','Загрузка запрошена. Оставьте интернет включённым и попробуйте офлайн-режим позже.'),
     failed:t('Download or verification failed. Connect to Wi-Fi and try again.','Боргирӣ ё санҷиши модел ноком шуд. Ба Wi-Fi пайваст шавед ва боз кӯшиш кунед.','Ошибка загрузки или проверки. Подключитесь к Wi-Fi и попробуйте снова.'),storage:t('Free at least 250 MB of storage, then try again.','Ҳадди ақал 250 МБ ҷой холӣ кунед ва боз кӯшиш кунед.','Освободите минимум 250 МБ памяти и повторите попытку.'),
     unavailable:t('No Android on-device recognizer is available.','Шинохти овоз дар дастгоҳи Android дастнорас аст.','Автономное распознавание Android недоступно.'),
     unsupported:t('Your speech service has no English offline model available.','Хидмати овозии шумо модели англисии офлайн надорад.','В вашей голосовой службе нет английской офлайн-модели.'),
     manual:t('Download an English offline speech pack in your device speech settings.','Дар танзимоти шинохти овози дастгоҳ бастаи англисии офлайнро боргирӣ кунед.','Загрузите английский офлайн-пакет в настройках распознавания речи устройства.'),
     busy:t('Speech service is busy. Try again.','Хидмати овоз банд аст. Боз кӯшиш кунед.','Служба распознавания занята. Попробуйте снова.')
    };info.textContent=texts[status]||texts.failed;
   };
   setupPending220={id,finish:callback};try{AndroidVoice.setupOffline220(id)}catch(err){setupPending220=null;callback('failed',0)}
  });
 }
 if(native||(!isAndroid&&R))control('🌐 '+t('Speak online (may use internet)','Онлайн гап занед (интернет лозим шуда метавонад)','Говорить онлайн (может требоваться интернет)'),()=>begin('online'));
 const doneButton=button(t('Finish speaking','Анҷоми гуфтор','Завершить речь'),()=>{if(!active||mode!=='offline')return;doneButton.disabled=true;doneButton.hidden=true;if(recording)recording.show('processing');info.textContent=t('Checking speech…','Овоз санҷида мешавад…','Проверяю речь…');try{AndroidVoice.finishOffline221(attempt)}catch(err){finish(attempt,[],'offline-error')}});doneButton.hidden=true;
 const reviewButton=button(t('Next (+5 XP)','Баъдӣ (+5 XP)','Далее (+5 XP)'),()=>{if(reviewing&&reviewAction)reviewAction()});reviewButton.hidden=true;
 const cancel=button(t('Cancel listening','Қатъи гӯшкунӣ','Отменить прослушивание'),()=>{
  if(reviewing){reset();return}
  if(!active||mode!=='offline')return;
  try{AndroidVoice.cancelOffline220(attempt)}catch(err){if(speechPending219&&speechPending219.id===attempt)speechPending219=null;finish(attempt,[],'cancelled')}
 });
 cancel.hidden=true;
 if(recording){recording.actions.append(doneButton,reviewButton,cancel);recording.panel.addEventListener('keydown',ev=>{if(ev.key==='Escape'&&((active&&mode==='offline')||(reviewing&&!cancel.hidden))){ev.preventDefault();cancel.click()}});}
 const observer=new MutationObserver(()=>{
  // Locked is expected while showing a rewarded answer; do not dismiss it.
  if(current()&&e.locked&&reviewing)return;
  if(!current()||e.locked){
   observer.disconnect();
   if(recording)recording.hide();
   if(e.locked&&document.getElementById('exControls')===c){
    // Online speaking and unscored practice use the ordinary game result. Remove obsolete controls.
    c.querySelectorAll('button,input').forEach(b=>{b.hidden=true;b.style.display='none'});
    const feedback=document.getElementById('exFeedback');if(!feedback||!feedback.textContent.trim())info.hidden=true;
    const next=document.getElementById('exNext');if(next&&!next.hidden){next.classList.add('speechNext226');if(typeof next.scrollIntoView==='function')next.scrollIntoView({block:'nearest',behavior:'smooth'});}
   }
   if(active&&mode==='offline'){try{AndroidVoice.cancelOffline220(attempt)}catch(err){}}
  }
 });
 observer.observe(document.getElementById('app')||document.body,{childList:true,attributes:true,subtree:true});
 if(e.speechContinue227){
  e.speechContinue227=false;
  if(offline)begin('offline');
 }
}
