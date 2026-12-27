// Device-local, voluntary usage report. No background network requests.
function day282(){return new Date(Date.now()+18000000).toISOString().slice(0,10)}
function read282(){
 try{const data=JSON.parse(localStorage.getItem('eeReports282'));if(data&&/^[0-9a-f]{32}$/.test(data.device)&&Array.isArray(data.rows))return data}catch{}
 return null
}
function tick282(elapsed=0){
 const d=read282();if(!d)return;
 const today=day282();
 d.rows=d.rows.filter(x=>x.date<=today&&Date.parse(today)-Date.parse(x.date)<30*86400000);
 let row=d.rows.find(x=>x.date===today);
 if(!row){row={date:today,xp:0,lessons:0,seconds:0};d.rows.push(row)}
 const date=day(),total=s.day===date?s.daily:0,count=s.daily177?.date===date?s.daily177.lessons:0;
 if(d.baseline){
  const same=d.baseline.date===date;
  row.xp+=Math.max(0,total-(same?d.baseline.total:0));
  row.lessons+=Math.max(0,count-(same?d.baseline.count:0))
 }
 d.baseline={date,total,count};
 row.seconds=Math.min(86400,row.seconds+elapsed);
 row.lang=['EN','TJ','RU'][s.lang]||'EN';
 row.level=['A1','A2','B1','B2','C1'][level]||'A1';
 row.version='28.2';
 try{localStorage.setItem('eeReports282',JSON.stringify(d))}catch{}
}
function install282(){
 let last=Date.now(),prev=last;
 const touch=()=>{last=Date.now()};
 for(const event of ['pointerdown','keydown','touchstart'])document.addEventListener(event,touch,{passive:true});
 document.addEventListener('visibilitychange',()=>{prev=Date.now();if(!document.hidden){touch();tick282()}});
 setInterval(()=>{const now=Date.now(),secs=Math.floor((now-prev)/1000);prev=now;
 if(!document.hidden&&now-last<90000&&secs>0&&secs<=20)tick282(secs)
 },15000);
 if(!document.hidden)tick282()
}
function reports282(panel){
 const wrap=make271('details',null,null);wrap.id='reports282';wrap.style.cssText='grid-column:1/-1;padding:14px;border:1px solid #ba96de;border-radius:14px;overflow-wrap:anywhere';panel.after(wrap);
 make271('summary',t('Usage report','Ҳисоботи истифода','Отчёт об использовании'),wrap);
 const content=make271('div',null,wrap);
 function redraw(){
  content.replaceChildren();const d=read282();
  make271('p',t('Optional. For adults or with a parent’s permission. Keep 30 days of activity on this device: random ID, date (UTC+5), app version, level, language, XP, lesson completions and estimated active time. No names, answers or recordings. Nothing is sent automatically.','Ихтиёрӣ. Барои калонсолон ё бо иҷозати волидон. Дар дастгоҳ барои 30 рӯз рамзи тасодуфӣ, сана (UTC+5), версия, сатҳ, забон, XP, шумораи дарсҳои анҷомшуда ва вақти тахминии фаъолият сабт мешаванд. Ном, ҷавоб ва сабти овоз дохил намешаванд. Ҳеҷ чиз худкор фиристода намешавад.','По желанию. Для взрослых или с разрешения родителей. На устройстве за 30 дней сохраняются случайный код, дата (UTC+5), версия, уровень, язык, XP, число завершённых уроков и примерное время активности. Без имён, ответов и аудио. Автоматической отправки нет.'),content);
  if(!d){
   button271(content,'enable282',t('Start local report','Оғози сабти маҳаллӣ','Начать запись на устройстве'),()=>{
    try{const device=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
     localStorage.setItem('eeReports282',JSON.stringify({device,rows:[]}));tick282();redraw()
    }catch{make271('p',t('Storage unavailable','Сабт дастрас нест','Хранилище недоступно'),content)}
   });return
  }
  make271('p',t('Share only with the app owner. Imported reports appear for up to 90 days. Stopping clears this phone’s report only.','Танҳо ба соҳиби барнома фиристед. Ҳисобот то 90 рӯз намоён аст. Қатъ кардан танҳо ҳисоботи ин телефонро пок мекунад.','Передавайте только владельцу приложения. Отчёты видны до 90 дней. Остановка очищает отчёт только на этом телефоне.'),content);
  const box=make271('textarea',null,content);box.id='text282';box.readOnly=true;box.rows=4;box.style.cssText='width:100%;font-size:14px;box-sizing:border-box';box.setAttribute('aria-label',wrap.querySelector('summary').textContent);
  box.value=JSON.stringify({format:'EE1',device:d.device,rows:d.rows});
  const msg=make271('small','',content);msg.setAttribute('role','status');
  button271(content,'copy282',t('Copy report','Нусхабардорӣ','Скопировать отчёт'),async()=>{
   box.focus();box.select();let ok=false;
   try{await navigator.clipboard.writeText(box.value);ok=true}catch{try{ok=document.execCommand('copy')}catch{}}
   msg.textContent=ok?t('Copied','Нусха гирифта шуд','Скопировано'):t('Select the text and copy it.','Матнро интихоб ва нусхабардорӣ кунед.','Выделите текст и скопируйте.')
  });
  button271(content,'stop282',t('Stop and clear report','Қатъ ва пок кардани ҳисобот','Остановить и очистить отчёт'),()=>{localStorage.removeItem('eeReports282');redraw()})
 }
 wrap.ontoggle=()=>{if(wrap.open){tick282();redraw()}};
}
