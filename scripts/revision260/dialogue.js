// A1+ dialogue UI. Alternating, fixed distinct voices in a single joined offline track.
(function(){
 const prevLesson=lesson,prevShow=show;
 let current=null;
 const el=id=>document.getElementById(id);
 function status(session){
  if(current!==session)return;
  const listen=el('dialogListen260'),stop=el('dialogStop260'),out=el('dialogStatus260');
  if(!listen||!stop||!out)return;
  const loading=session.loading,playing=!!session.player;
  listen.disabled=!!(loading||playing);
  listen.textContent=loading?t('Preparing…','Омодасозӣ…','Подготовка…'):playing?t('Playing…','Садо фаъол аст…','Воспроизведение…'):'🔊 '+t('Listen to dialogue','Муколамаро гӯш кунед','Прослушать диалог');
  stop.disabled=!loading&&!playing;
  out.textContent=session.message==='error'?t('Offline audio unavailable. Tap Listen to retry.','Сабти офлайн дастнорас аст. Боз гӯш кунед.','Офлайн-запись недоступна. Повторите попытку.'):session.message==='finished'?t('Dialogue finished.','Гӯшкунӣ анҷом ёфт.','Диалог завершён.'):session.message==='stopped'?t('Audio stopped.','Садо қатъ шуд.','Аудио остановлено.'):loading?t('Preparing offline recording…','Сабти офлайн омода мешавад…','Подготовка офлайн-записи…'):'';
 }
 function stop(session,discard=false,msg=''){
  if(!session)return;
  session.epoch++;
  const a=session.player;session.player=null;
  if(a){a.onended=a.onerror=null;try{a.pause();a.removeAttribute('src');a.load()}catch(e){}}
  if(session.loading){session.loading=false;try{session.abort.abort()}catch(e){}session.abort=null}
  if(discard&&session.url){URL.revokeObjectURL(session.url);session.url=null}
  session.message=msg;status(session);
 }
 function prepare(session){
  if(current!==session||session.url||session.loading||document.hidden)return;
  session.loading=true;session.message='';const token=++session.epoch,controller=new AbortController();
  session.abort=controller;status(session);
  const active=()=>current===session&&session.epoch===token&&!document.hidden;
  (async()=>{
   try{
    const chunks=[];
    for(const line of session.entry.lines){
     if(!active())return;
     const gender=line.speaker===0?'male':'female',url=packAudio236[gender][line.key];
     if(!url)throw Error('Missing local voice');
     const r=await fetch(url,{signal:controller.signal});if(!r.ok)throw Error('Missing local recording');
     const bytes=new Uint8Array(await r.arrayBuffer());
     if(bytes.length<1000||bytes.length>80000||bytes.length%144)throw Error('Invalid recording length');
     for(let i=0;i<bytes.length;i+=144)if(bytes[i]!==255||bytes[i+1]!==243||bytes[i+2]!==100)throw Error('Invalid recording format');
     if(!active())return;chunks.push(bytes);
    }
    if(!active())return;
    session.url=URL.createObjectURL(new Blob(chunks,{type:'audio/mpeg'}));session.loading=false;session.abort=null;status(session);
   }catch(e){if(active()){session.loading=false;session.abort=null;session.message='error';status(session)}}
  })();
 }
 function listen(session){
  if(current!==session||session.player||document.hidden)return;
  if(!session.url){prepare(session);return}
  if(typeof stopVoiceSample233==='function')stopVoiceSample233();
  const token=++session.epoch;
  try{
   const a=new Audio(session.url);a.playbackRate=s.slow203?0.88:1;session.player=a;session.message='';status(session);
   const active=()=>current===session&&session.player===a&&session.epoch===token;
   const fail=()=>{if(active())stop(session,false,'error')};
   a.onended=()=>{if(active())stop(session,false,'finished')};a.onerror=fail;
   const p=a.play();if(p&&typeof p.catch==='function')p.catch(fail);
  }catch(e){if(current===session&&session.epoch===token)stop(session,false,'error')}
 }
 show=function(h){
  if(current&&!String(h).includes('id="dialog260"')){const old=current;current=null;stop(old,true)}
  return prevShow(h);
 };
 function background(){if(current)stop(current,false,'stopped')}
 document.addEventListener('visibilitychange',()=>{if(document.hidden)background()});
 window.addEventListener('pagehide',background);window.addEventListener('blur',background);
 document.addEventListener('freeze',background);
 lesson=function(i,j){
  const entry=dialogBank260[i];if(j!==3||!entry)return prevLesson(i,j);
  if(current){const old=current;current=null;stop(old,true)}
  const session={entry,epoch:0,loading:false,player:null,url:null,abort:null,message:''};current=session;
  show('<article id="dialog260"><h2 id="dialogTitle260"></h2><div class="dialog-controls260"><div class="dialog-audio260"><button id="dialogListen260" type="button"></button><button id="dialogStop260" type="button"></button></div><p id="dialogStatus260" role="status" aria-live="polite"></p><button id="dialogTranslate260" type="button" aria-expanded="false"></button></div><div class="dialog-scene260" id="dialogTurns260"></div><button id="dialogComplete260" type="button"></button></article>');
  el('dialogTitle260').textContent=units[i].name[s.lang]+' · '+t('Conversation','Муколама','Диалог');
  el('dialogStop260').textContent=t('Stop audio','Қатъи садо','Остановить');
  el('dialogComplete260').textContent=t('Complete','Анҷом','Завершить');
  el('dialogComplete260').onclick=()=>{if(current!==session)return;el('dialogComplete260').disabled=true;complete(i,3)};
  el('dialogListen260').onclick=()=>listen(session);el('dialogStop260').onclick=()=>stop(session,false,'stopped');
  const list=el('dialogTurns260');
  for(const line of entry.lines){
   const turn=document.createElement('div');turn.className='dialog-turn260';turn.dataset.speaker=line.speaker;
   const who=document.createElement('strong');who.className='dialog-name260';who.textContent=entry.speakers[line.speaker];
   const en=document.createElement('p');en.className='dialog-text260';en.textContent=line.en;
   const tr=document.createElement('p');tr.className='dialog-translation260';tr.textContent=s.lang===2?line.ru:line.tj;tr.hidden=true;
   turn.append(who,en,tr);list.append(turn);
  }
  const trBtn=el('dialogTranslate260');let expanded=false;
  function translated(){
   trBtn.setAttribute('aria-expanded',String(expanded));
   trBtn.textContent=expanded?t('Hide translation','Тарҷумаро пинҳон кунед','Скрыть перевод'):t('Show Tajik translation','Тарҷумаро нишон диҳед','Показать перевод');
   for(const p of list.querySelectorAll('.dialog-translation260'))p.hidden=!expanded;
  }
  trBtn.onclick=()=>{expanded=!expanded;translated()};translated();
  // The existing separate Back toolbar remains visible, and playback controls
  // stick below it rather than overlapping it on small screens.
  const header=document.querySelector('header'),nav=el('navigation259');
  el('dialog260').style.setProperty('--dialog-top260',((header?header.offsetHeight:72)+(nav?nav.offsetHeight:56)+4)+'px');
  status(session);prepare(session);
 };
})();
