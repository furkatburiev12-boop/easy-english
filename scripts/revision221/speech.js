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
 if(isAndroid&&!offline){info.textContent=t('Install Easy English 22.1 APK to enable offline speaking.','Барои машқи гуфтор бе интернет APK-и Easy English 22.1-ро насб кунед.','Для автономной речи установите APK Easy English 22.1.');}
 if(!offline&&!native&&!R){info.textContent=t('Speech recognition is unavailable. You can still practise aloud.','Шинохти овоз дастнорас аст. Метавонед бо овоз машқ кунед.','Распознавание речи недоступно. Можно практиковаться вслух.');return}
 let attempt=0, mode='', active=false, setting=false;
 const controls=[];
 const visible=()=>document.getElementById('exControls')===c&&!e.locked;
 const reset=()=>{active=false;mode='';controls.forEach(b=>b.disabled=setting);if(cancel)cancel.hidden=true;if(doneButton){doneButton.hidden=true;doneButton.disabled=false}};
 const control=(label,fn)=>{let b=button(label,fn);controls.push(b);return b};
 function finish(id,alts,error){
  if(attempt!==id||!visible())return;
  reset();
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
   info.textContent=messages[error]||messages['offline-error'];return;
  }
  const heard=Array.isArray(alts)?alts.filter(x=>typeof x==='string'&&x.trim()):[];
  if(!heard.length){finish(id,[],'no-speech');return}
  let correct=heard.find(x=>norm13(x)===norm13(target));
  info.textContent=t('Heard: ','Шунида шуд: ','Распознано: ')+(correct||heard[0]);
  if(correct){grade13(correct,target);return}
  info.textContent+=' — '+t('Try again. No points lost.','Боз кӯшиш кунед. Хол кам намешавад.','Попробуйте снова. Баллы не списаны.');
 }
 function begin(which){
  if(!visible()||active||setting)return;
  if(which==='offline'&&!offline)return;
  const id=++speechSequence219;attempt=id;active=true;mode=which;
  controls.forEach(b=>b.disabled=true);
  cancel.hidden=which!=='offline';doneButton.hidden=true;doneButton.disabled=false;
  info.textContent=t('Preparing recognition…','Шинохти овоз омода мешавад…','Подготовка распознавания…');
  let state=status=>{if(attempt!==id||!visible())return;
   let texts={checking:t('Checking the offline English model…','Модели англисии офлайн санҷида мешавад…','Проверка английской офлайн-модели…'),permission:t('Allow microphone access to continue.','Барои идома ба микрофон иҷозат диҳед.','Разрешите доступ к микрофону.'),listening:t('Listening offline. Speak now, then tap Finish speaking.','Бе интернет гӯш мекунад. Ҳоло гап занед, баъд «Анҷоми гуфтор»-ро пахш кунед.','Слушаю без интернета. Говорите, затем нажмите «Завершить речь».'),processing:t('Checking speech…','Овоз санҷида мешавад…','Проверяю речь…')};
   info.textContent=texts[status]||info.textContent;doneButton.hidden=status!=='listening';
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
   if(!visible()||active||setting)return;setting=true;controls.forEach(b=>b.disabled=true);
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
 const doneButton=button(t('Finish speaking','Анҷоми гуфтор','Завершить речь'),()=>{if(!active||mode!=='offline')return;doneButton.disabled=true;info.textContent=t('Checking speech…','Овоз санҷида мешавад…','Проверяю речь…');try{AndroidVoice.finishOffline221(attempt)}catch(err){finish(attempt,[],'offline-error')}});doneButton.hidden=true;
 const cancel=button(t('Cancel listening','Қатъи гӯшкунӣ','Отменить прослушивание'),()=>{
  if(!active||mode!=='offline')return;
  try{AndroidVoice.cancelOffline220(attempt)}catch(err){if(speechPending219&&speechPending219.id===attempt)speechPending219=null;finish(attempt,[],'cancelled')}
 });
 cancel.hidden=true;
 const observer=new MutationObserver(()=>{
  if(document.getElementById('exControls')!==c||e.locked){
   observer.disconnect();
   if(active&&mode==='offline'){try{AndroidVoice.cancelOffline220(attempt)}catch(err){}}
  }
 });
 observer.observe(document.getElementById('app')||document.body,{childList:true,attributes:true,subtree:true});
}
