
function settings229(){
 show('<article class="settings229"><div class="settings229-head"><h2>⚙️ '+t('Settings','Танзимот','Настройки')+'</h2><button id="settingsBack229" type="button">'+t('← Profile','← Профил','← Профиль')+'</button></div><div id="settingsGroups229"></div><p class="settings229-version">Easy English 22.9</p></article>');
 if(typeof nav206==='function')nav206(3);
 const groups=document.getElementById('settingsGroups229');
 document.getElementById('settingsBack229').onclick=()=>profile();
 function node(tag,txt,parent,cls){
  const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;if(parent)parent.append(el);return el;
 }
 function group(label){
  const section=node('section','',groups,'settings229-group');node('h3',label,section);return section;
 }
 function row(parent,label){
  const a=node('label','',parent,'settings229-row');node('span',label,a,'settings229-label');return a;
 }
 function choice(parent,id,label,selected,opts,onChange){
  const a=row(parent,label),select=node('select','',a);
  select.id=id;select.setAttribute('aria-label',label);
  for(const [value,text] of opts){const option=node('option',text,select);option.value=value}
  select.value=String(selected);select.onchange=()=>onChange(select.value);
  return select;
 }
 function toggle(parent,id,label,checked,onChange){
  const a=row(parent,label),input=node('input','',a);input.type='checkbox';input.id=id;input.checked=checked;input.setAttribute('aria-label',label);input.setAttribute('role','switch');
  input.onchange=()=>onChange(input.checked);
  return input;
 }
 function action(parent,id,label,fn,detail){
  const b=node('button','',parent,'settings229-action');b.type='button';b.id=id;
  const content=node('span','',b,'settings229-actiontext');node('span',label,content);
  if(detail)node('small',detail,content);
  node('span','›',b,'settings229-chevron').setAttribute('aria-hidden','true');
  b.onclick=fn;return b;
 }
 const general=group(t('Language & appearance','Забон ва намуди экран','Язык и оформление'));
 choice(general,'settingsLanguage229',t('App language','Забони барнома','Язык приложения'),s.lang,[['0','English'],['1','Тоҷикӣ'],['2','Русский']],v=>{
  if(!['0','1','2'].includes(v))return;
  s.lang=Number(v);const original=document.getElementById('language');if(original)original.value=v;save();settings229();
 });
 choice(general,'settingsTheme229',t('Theme','Намуди экран','Тема'),s.theme==='light'?'light':'dark',[
  ['light',t('Light','Равшан','Светлая')],['dark',t('Dark','Торик','Тёмная')]
 ],v=>{s.theme=v==='light'?'light':'dark';applyTheme();save()});
 const audio=group(t('Sound & pronunciation','Садо ва талаффуз','Звук и произношение'));
 toggle(audio,'settingsSound229',t('Sound effects','Садои бозӣ','Звуковые эффекты'),s.sound!==false,v=>{s.sound=v;save()});
 toggle(audio,'settingsVibration229',t('Vibration','Ларзиш','Вибрация'),!!s.vibration,v=>{s.vibration=v;save()});
 choice(audio,'settingsVoice229',t('Pronunciation voice','Овози талаффуз','Голос произношения'),s.voice203==='male'?'male':'female',[
  ['female',t('Female','Занона','Женский')],['male',t('Male','Мардона','Мужской')]
 ],v=>{s.voice203=v==='male'?'male':'female';save()});
 choice(audio,'settingsSpeed229',t('Pronunciation speed','Суръати талаффуз','Скорость произношения'),s.slow203?'slow':'normal',[
  ['normal',t('Normal','Муқаррарӣ','Обычная')],['slow',t('Slow','Суст','Медленная')]
 ],v=>{s.slow203=v==='slow';save()});
 const preview=node('button','🔊 '+t('Hear example','Намунаро гӯш кунед','Послушать пример'),audio,'settings229-preview');preview.type='button';preview.id='settingsPreview229';preview.onclick=()=>speak('hello');
 const speech=group(t('Speaking','Гуфтор','Речь'));
 const mode=speechMode228(),modeLabel=mode==='offline'?t('Offline','Офлайн','Офлайн'):mode==='online'?t('Online','Онлайн','Онлайн'):t('Practice without scoring','Машқ бе хол','Практика без баллов');
 action(speech,'settingsSpeaking229',t('Speaking settings','Танзимоти гуфтор','Настройки речи'),()=>speechSettings228(false),modeLabel);
 const data=group(t('Data & updates','Маълумот ва навсозиҳо','Данные и обновления'));
 action(data,'settingsBackup229',t('Backup / restore progress','Нусха ва барқароркунии пешрафт','Резервная копия и восстановление'),()=>backup171());
 const bridge=window.AndroidVoice;
 if(bridge&&(typeof bridge.checkAppUpdates225==='function'||typeof bridge.checkUpdates==='function')){
  const native=typeof bridge.checkAppUpdates225==='function';
  action(data,'settingsUpdate229',native?t('Check for updates','Санҷиши навсозиҳо','Проверить обновления'):t('Check for lesson updates','Санҷиши навсозии дарсҳо','Проверить обновления уроков'),()=>{
   if(native)bridge.checkAppUpdates225(true,t('en','tg','ru'));else bridge.checkUpdates();
  });
  if(!native)node('p',t('Install the Easy English 22.5 APK once to enable app updates.','APK-и Easy English 22.5-ро як бор насб кунед, то навсозии барнома дастрас шавад.','Один раз установите APK Easy English 22.5, чтобы включить обновления приложения.'),data,'settings229-note');
 }
 if(bridge&&typeof bridge.resetLessons==='function'){
  action(data,'settingsRestore229',t('Restore original lessons','Барқарор кардани дарсҳои аслӣ','Восстановить исходные уроки'),()=>bridge.resetLessons(),t('Installed lesson version is restored; learning progress stays saved.','Дарсҳои аслӣ барқарор мешаванд; пешрафт нигоҳ дошта мешавад.','Восстанавливаются встроенные уроки; прогресс сохраняется.'));
 }
}
const profileBefore229=profile;
profile=function(){
 profileBefore229();
 const a=app.querySelector('article');if(!a)return;
 const b=document.createElement('button');b.type='button';b.id='openSettings229';b.textContent='⚙️ '+t('Settings','Танзимот','Настройки');b.onclick=()=>settings229();
 a.insertBefore(b,a.children[1]||null);
 const first=a.querySelector('button[onclick="dictionary()"]')||a.querySelector('button[onclick="review()"]');
 if(first){const h=document.createElement('h3');h.textContent=t('Learning tasks','Машқҳои омӯзишӣ','Учебные задания');a.insertBefore(h,first)}
};
