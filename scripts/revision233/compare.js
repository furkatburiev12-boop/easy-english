
const voiceOptions233=[['male',[['ryan','Ryan',true],['thomas','Thomas',false],['george','George',false]]],['female',[['sonia','Sonia',true],['libby','Libby',false],['emma','Emma',false]]]];
function stopVoiceSample233(){
 ++speechToken203;
 if(player203){try{player203.pause()}catch(e){}player203=null}
 if(typeof disconnectClarity232==='function')disconnectClarity232();
 if(window.speechSynthesis)try{window.speechSynthesis.cancel()}catch(e){}
}
function playVoiceSample233(key,label){
 const clip=voiceSamples233.clips[key];if(!clip)return;
 stopVoiceSample233();
 const status=document.getElementById('voiceStatus233'),token=speechToken203;
 const a=new Audio('data:audio/mpeg;base64,'+clip);a.playbackRate=1;player203=a;
 if(status)status.textContent=t('Playing: ','Садо: ','Воспроизводится: ')+label;
 a.onended=()=>{if(token===speechToken203){player203=null;if(status)status.textContent=t('Finished: ','Анҷом: ','Готово: ')+label}};
 a.play().catch(()=>{if(token===speechToken203){player203=null;if(status)status.textContent=t('Unable to play. Try again.','Садо дастнорас аст. Боз кӯшиш кунед.','Не удалось воспроизвести. Повторите попытку.')}});
}
function voiceCompare233(){
 stopVoiceSample233();
 show('<article class="settings229"><div class="settings229-head"><h2>🔊 '+t('Compare voices','Муқоисаи овозҳо','Сравнение голосов')+'</h2><button id="voiceBack233" type="button">'+t('← Settings','← Танзимот','← Настройки')+'</button></div><p>'+t('Listen to the same sentence at normal playback speed. These samples do not change your saved voice.','Як ҷумларо бо овозҳои гуногун ва суръати муқаррарӣ гӯш кунед. Ин намунаҳо овози захирашудаи шуморо иваз намекунанд.','Слушайте одну фразу разными голосами на обычной скорости. Образцы не меняют сохранённый голос.')+'</p><h3 id="voiceSentence233"></h3><p id="voiceStatus233" role="status" aria-live="polite"></p><div id="voiceGroups233"></div><button type="button" id="voiceStop233">'+t('Stop audio','Қатъи садо','Остановить звук')+'</button></article>');
 if(typeof nav206==='function')nav206(3);
 document.getElementById('voiceSentence233').textContent=voiceSamples233.sentence;
 document.getElementById('voiceBack233').onclick=()=>{stopVoiceSample233();settings229()};
 document.getElementById('voiceStop233').onclick=()=>{stopVoiceSample233();const a=document.getElementById('voiceStatus233');if(a)a.textContent=t('Stopped','Садо қатъ шуд','Остановлено')};
 const root=document.getElementById('voiceGroups233');
 for(const [gender,options] of voiceOptions233){
  const section=document.createElement('section');section.className='settings229-group';
  const h=document.createElement('h3');h.textContent=gender==='male'?t('Male voices','Овозҳои мардона','Мужские голоса'):t('Female voices','Овозҳои занона','Женские голоса');section.append(h);
  for(const [key,label,current] of options){
   const button=document.createElement('button');button.type='button';button.id='voiceSample233-'+key;
   button.textContent='🔊 '+label+(current?' — '+t('current speaker','овози ҳозира','текущий голос'):'');
   button.onclick=()=>playVoiceSample233(key,label);section.append(button);
  }
  root.append(section);
 }
}
