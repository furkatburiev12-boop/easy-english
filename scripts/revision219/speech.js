let speechSequence219=0;
window.speechResult219=function(id,alternatives,error){if(speechPending219&&speechPending219.id===id){const cb=speechPending219.finish;speechPending219=null;cb(alternatives,error)}};
let speechPending219=null;
function speech219(c,e,target,button){
 const info=document.createElement('p');info.setAttribute('role','status');c.append(info);
 const isAndroid=!!window.AndroidVoice;
 const native=isAndroid&&typeof AndroidVoice.recognizeSpeech==='function';
 const R=window.SpeechRecognition||window.webkitSpeechRecognition;
 info.textContent=t('Repeat aloud. Speech recognition may need internet.','Бо овози баланд такрор кунед. Барои шинохти овоз интернет лозим шуда метавонад.','Повторите вслух. Для распознавания может потребоваться интернет.');
 if(isAndroid&&!native){info.textContent=t('Update the Android app to version 21.9 to enable speech recognition.','Барои шинохти овоз барномаи Android-ро ба версияи 21.9 навсозӣ кунед.','Для распознавания речи обновите приложение Android до версии 21.9.');return}
 if(!native&&!R){info.textContent=t('Speech recognition is unavailable on this device. You can still practise aloud.','Шинохти овоз дар ин дастгоҳ дастнорас аст. Метавонед бо овоз машқ кунед.','Распознавание речи недоступно на этом устройстве. Можно практиковаться вслух.');return}
 let attempt=0;
 const b=button('🎙️ '+t('Speak','Гап занед','Говорите'),()=>{
  if(e.locked||b.disabled)return;
  const id=++speechSequence219;attempt=id;b.disabled=true;
  info.textContent=t('Listening…','Гӯш карда истодааст…','Слушаю…');
  function finish(alts,error){
   if(attempt!==id||document.getElementById('exControls')!==c||e.locked)return;
   b.disabled=false;
   if(error){
    const messages={
     unavailable:t('No speech recognition service is available. Enable or install an Android speech recognition service.','Хидмати шинохти овоз дастнорас аст. Хидмати шинохти овози Android-ро фаъол ё насб кунед.','Служба распознавания речи недоступна. Включите или установите службу распознавания Android.'),
     cancelled:t('Listening cancelled. Tap Speak to try again.','Шинохт қатъ шуд. Барои такрор «Гап занед»-ро пахш кунед.','Распознавание отменено. Нажмите «Говорите» для повтора.'),
     'not-allowed':t('Microphone access was denied. Check the speech service permissions.','Дастрасӣ ба микрофон рад шуд. Иҷозатҳои хидмати овозро санҷед.','Доступ к микрофону отклонён. Проверьте разрешения голосовой службы.'),
     'no-speech':t('No speech was detected. Please try again.','Овоз шунида нашуд. Боз кӯшиш кунед.','Речь не обнаружена. Попробуйте снова.'),
     network:t('Speech recognition needs a working connection. Try again online.','Барои шинохти овоз пайвастшавӣ лозим аст. Бо интернет боз кӯшиш кунед.','Для распознавания нужно подключение. Попробуйте снова с интернетом.'),
     busy:t('Speech service is busy. Try again.','Хидмати овоз банд аст. Боз кӯшиш кунед.','Служба занята. Попробуйте снова.')
    };
    info.textContent=messages[error]||t('Recognition could not finish. Please try again.','Шинохти овоз анҷом наёфт. Боз кӯшиш кунед.','Распознавание не завершилось. Попробуйте снова.');return;
   }
   const heard=Array.isArray(alts)?alts.filter(x=>typeof x==='string'&&x.trim()):[];
   if(!heard.length){finish([],'no-speech');return}
   let correct=heard.find(x=>norm13(x)===norm13(target));
   info.textContent=t('Heard: ','Шунида шуд: ','Распознано: ')+(correct||heard[0]);
   if(correct){grade13(correct,target);return}
   info.textContent+=' — '+t('Try again. No points lost.','Боз кӯшиш кунед. Хол кам намешавад.','Попробуйте снова. Баллы не списаны.');
  }
  try{
   if(typeof speechToken203!=='undefined')++speechToken203;
   if(typeof player203!=='undefined'&&player203){player203.pause();player203=null}
   if(window.speechSynthesis)window.speechSynthesis.cancel();
   if(native){
    speechPending219={id,finish};
    AndroidVoice.recognizeSpeech(id);
   }else{
    const r=new R();r.lang='en-GB';r.maxAlternatives=5;r.interimResults=false;
    let done=false;const settle=(values,err)=>{if(!done){done=true;finish(values,err)}};
    r.onresult=ev=>settle(Array.from(ev.results[0],x=>x.transcript),'');
    r.onerror=ev=>settle([],ev.error||'unavailable');
    r.onend=()=>settle([],'no-speech');r.start();
   }
  }catch(err){if(speechPending219&&speechPending219.id===id)speechPending219=null;finish([],'unavailable')}
 });
}
