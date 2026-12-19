let speechSequence219=0;
let speechPending219=null, setupPending220=null;
window.speechResult219=function(id,alternatives,error){
 if(speechPending219&&speechPending219.id===id){const cb=speechPending219.finish;speechPending219=null;cb(alternatives,error)}
};
window.offlineState220=function(id,status){if(speechPending219&&speechPending219.id===id)speechPending219.state(status)};
window.offlineSetup220=function(id,status,progress){if(setupPending220&&setupPending220.id===id){const cb=setupPending220.finish;if(!['downloading','checking'].includes(status))setupPending220=null;cb(status,progress)}};
function speech219(c,e,target,button){
 const info=document.createElement('p');info.setAttribute('role','status');c.append(info);
 const isAndroid=!!window.AndroidVoice;
 const offline=isAndroid&&typeof AndroidVoice.recognizeOffline220==='function';
 const native=isAndroid&&typeof AndroidVoice.recognizeSpeech==='function';
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 info.textContent=t('Offline speaking works after English recognition is installed on your device.','Машқи гуфтор бе интернет пас аз насби шинохти овози англисӣ дар дастгоҳ кор мекунад.','Речь без интернета доступна после установки английской модели распознавания на устройстве.');
 if(isAndroid&&!offline){info.textContent=t('Install Easy English 22.0 APK to enable offline speaking.','Барои машқи гуфтор бе интернет APK-и Easy English 22.0-ро насб кунед.','Для автономной речи установите APK Easy English 22.0.');}
 if(!offline&&!native&&!R){info.textContent=t('Speech recognition is unavailable. You can still practise aloud.','Шинохти овоз дастнорас аст. Метавонед бо овоз машқ кунед.','Распознавание речи недоступно. Можно практиковаться вслух.');return}
 let attempt=0, mode='', active=false, setting=false;
 const controls=[];
 const visible=()=>document.getElementById('exControls')===c&&!e.locked;
 const reset=()=>{active=false;mode='';controls.forEach(b=>b.disabled=setting);if(cancel)cancel.hidden=true};
 const control=(label,fn)=>{let b=button(label,fn);controls.push(b);return b};
 function finish(id,alts,error){
  if(attempt!==id||!visible())return;
  reset();
  if(error){
   const messages={
    'offline-unavailable':t('On-device recognition is not available. Enable or update your Android speech service, or choose online speaking.','Шинохти овоз дар дастгоҳ дастнорас аст. Хидмати овозии Android-ро фаъол ё навсозӣ кунед, ё машқи онлайнро интихоб кунед.','Автономное распознавание недоступно. Включите или обновите голосовую службу Android либо выберите онлайн-режим.'),
    'offline-model':t('English offline model is not ready. Connect to Wi-Fi and tap Set up offline English.','Модели англисии офлайн омода нест. Ба Wi-Fi пайваст шуда, «Омодасозии англисии офлайн»-ро пахш кунед.','Английская офлайн-модель не готова. Подключитесь к Wi-Fi и нажмите «Настроить английский офлайн».'),
    'offline-unsupported':t('This speech service does not offer an English offline model. Try updating the service or use online speaking.','Ин хидмат модели англисии офлайн надорад. Хидматро навсозӣ кунед ё машқи онлайнро истифода баред.','Эта служба не поддерживает английскую офлайн-модель. Обновите её или используйте онлайн-режим.'),
    'offline-timeout':t('Offline recognition timed out. Please try again.','Муҳлати шинохти офлайн гузашт. Боз кӯшиш кунед.','Истекло время автономного распознавания. Попробуйте снова.'),
    'offline-error':t('Offline recognition could not finish. Check the English model and retry.','Шинохти офлайн анҷом наёфт. Модели англисиро санҷида, боз кӯшиш кунед.','Автономное распознавание не завершилось. Проверьте английскую модель и повторите попытку.'),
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
  cancel.hidden=which!=='offline';
  info.textContent=t('Preparing recognition…','Шинохти овоз омода мешавад…','Подготовка распознавания…');
  let state=status=>{if(attempt!==id||!visible())return;
   let texts={checking:t('Checking the offline English model…','Модели англисии офлайн санҷида мешавад…','Проверка английской офлайн-модели…'),permission:t('Allow microphone access to continue.','Барои идома ба микрофон иҷозат диҳед.','Разрешите доступ к микрофону.'),listening:t('Listening offline…','Бе интернет гӯш мекунад…','Слушаю без интернета…'),processing:t('Checking speech…','Овоз санҷида мешавад…','Проверяю речь…')};
   info.textContent=texts[status]||info.textContent;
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
  control(t('Set up offline English (one-time download)','Омодасозии англисии офлайн (як бор боргирӣ)','Настроить английский офлайн (разовая загрузка)'),()=>{
   if(!visible()||active||setting)return;setting=true;controls.forEach(b=>b.disabled=true);
   const id=++speechSequence219;
   const callback=(status,progress)=>{
    if(!visible())return;
    if(status==='checking'||status==='downloading'){
     info.textContent=status==='checking'?t('Checking model…','Модел санҷида мешавад…','Проверка модели…'):t('Downloading English model: ','Боргирии модели англисӣ: ','Загрузка английской модели: ')+Math.max(0,Math.min(100,progress))+'%';return;
    }
    setting=false;reset();
    const texts={
     ready:t('English offline model is ready. Tap Speak offline.','Модели англисии офлайн омода аст. «Бе интернет гап занед»-ро пахш кунед.','Английская офлайн-модель готова. Нажмите «Говорить офлайн».'),
     scheduled:t('Download requested. Keep internet on, then try offline speaking again later.','Боргирӣ дархост шуд. Интернетро фаъол нигоҳ дошта, баъд боз кӯшиш кунед.','Загрузка запрошена. Оставьте интернет включённым и попробуйте офлайн-режим позже.'),
     failed:t('Model setup failed. Connect to Wi-Fi and update your Android speech service, then retry.','Омодасозии модел ноком шуд. Ба Wi-Fi пайваст шавед, хидмати овозии Android-ро навсозӣ кунед ва боз кӯшиш кунед.','Не удалось настроить модель. Подключитесь к Wi-Fi, обновите голосовую службу Android и повторите попытку.'),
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
